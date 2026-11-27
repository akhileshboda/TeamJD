// A real photo in the hero's frame: black and white, corner marks. Used for every photo on Home.
export default function Framed({ src, alt = '', style, className = '', loading = 'lazy', onLoad, children }) {
  return (
    <div className={`jd-framed ${className}`}>
      <div className="jd-pic">
        {src ? <img className="jd-bw" src={src} alt={alt} style={style} loading={loading} decoding="async" onLoad={onLoad} /> : null}
      </div>
      <div className="jd-marks" aria-hidden="true"><i /><i /><i /><i /></div>
      {children}
    </div>
  )
}
