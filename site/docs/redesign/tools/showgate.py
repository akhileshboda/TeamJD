#!/usr/bin/env python3
"""Stop hook: a turn that changed the site's UI can't end until a render was looked at.

Reads the hook JSON on stdin. If this session's own tool calls since the user's last message
edited a file under site/client/src (jsx, tsx, js, css; tests excluded; other sessions' edits
in the same checkout don't count), and the turn contains no look at an
image (a Read of a png/jpg/webp, a browser or simulator screenshot, or an image sent with
SendUserFile), it blocks the stop once with the reason. It never blocks twice in a row
(stop_hook_active), and any error lets the turn end.
Kill switch: touch site/.claude/showgate.off
"""
import json, os, re, sys
from datetime import datetime

SITE = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
UI_EXT = ('.jsx', '.tsx', '.js', '.css')
IMG_EXT = ('.png', '.jpg', '.jpeg', '.webp', '.gif')
NOTES = ('<system-reminder', '<task-notification', '[SYSTEM NOTIFICATION', '<side-sessions-event', '<ci-monitor-event')
WRITES = re.compile(r"""sed -i[^\n;|&]*client/src|>>?\s*["']?[^\s;|&]*client/src|tee\s+(-a\s+)?["']?[^\s;|&]*client/src"""
                    r"""|open\(["'][^"']*client/src[^"']*["'],\s*["'][wa]|git (checkout|restore|apply)[^\n;|&]*client/src""")


def ts(s):
    return datetime.fromisoformat(s.replace('Z', '+00:00')).timestamp()


def typed(entry):
    """True for a message the user typed (not a tool result, not a hook or system note)."""
    if entry.get('type') != 'user' or entry.get('isMeta') or entry.get('isSidechain'):
        return False
    c = entry.get('message', {}).get('content')
    if isinstance(c, str):
        texts = [c]
    elif isinstance(c, list) and not any(b.get('type') == 'tool_result' for b in c):
        texts = [b.get('text', '') for b in c if b.get('type') == 'text']
    else:
        return False
    return any(t.strip() and not t.lstrip().startswith(NOTES) for t in texts)


def edited(block):
    """UI files this tool call wrote, or ['?'] for a shell command that writes under client/src."""
    if block.get('type') != 'tool_use':
        return []
    name, inp = block.get('name', ''), block.get('input') or {}
    if name in ('Edit', 'Write', 'MultiEdit'):
        f = str(inp.get('file_path', ''))
        if '/client/src/' in f and f.endswith(UI_EXT) and '.test.' not in f:
            return [f.split('/site/')[-1]]
    if name == 'Bash':
        cmd = str(inp.get('command', ''))
        if WRITES.search(cmd):
            return ['?']
    return []


def looked(block):
    if block.get('type') != 'tool_use':
        return False
    name, inp = block.get('name', ''), block.get('input') or {}
    if name == 'Read':
        return str(inp.get('file_path', '')).lower().endswith(IMG_EXT)
    if name == 'SendUserFile':
        return any(str(f).lower().endswith(IMG_EXT) for f in inp.get('files') or [])
    if inp.get('action') in ('screenshot', 'zoom'):
        return True
    return 'screenshot' in json.dumps(inp).lower() and name.endswith('browser_batch')


def changed_since(t):
    root, hits = os.path.join(SITE, 'client', 'src'), []
    for d, _, files in os.walk(root):
        for f in files:
            if f.endswith(UI_EXT) and '.test.' not in f:
                p = os.path.join(d, f)
                if os.path.getmtime(p) > t:
                    hits.append(os.path.relpath(p, SITE))
    return hits


def main():
    d = json.load(sys.stdin)
    if d.get('stop_hook_active') or os.path.exists(os.path.join(SITE, '.claude', 'showgate.off')):
        return
    start, seen, mine = None, False, []
    with open(d['transcript_path']) as fh:
        for line in fh:
            try:
                e = json.loads(line)
            except ValueError:
                continue
            if typed(e) and e.get('timestamp'):
                start, seen, mine = ts(e['timestamp']), False, []
            elif e.get('type') == 'assistant':
                c = e.get('message', {}).get('content')
                if isinstance(c, list):
                    seen = seen or any(looked(b) for b in c)
                    for b in c:
                        mine += edited(b)
    if start is None or seen or not mine:
        return
    recent = changed_since(start)
    hits = [f for f in mine if f != '?'] or recent
    if not recent or not hits:
        return
    print(json.dumps({'decision': 'block', 'reason': (
        'SHOW GATE (PAGE-PLAYBOOK.md, "Look before you show"): this turn changed %d UI file(s) (%s) and you '
        'looked at no render. Capture the changed screen at 1440 and 390, Read both, compare with the approved '
        'reference, fix what is wrong, and show the captures inline. If the change cannot be rendered, say why '
        'in one line and stop.') % (len(hits), ', '.join(hits[:3]))}))


if __name__ == '__main__':
    try:
        main()
    except Exception:
        pass
