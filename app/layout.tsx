import './rooms.css';
export const metadata={title:'CF. — Signature Edition',robots:{index:false,follow:false}};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="es-CL"><body><a className="skip" href="#main">Ir al contenido</a><header><a className="mark" href="/" aria-label="cf. Camilo Fuenzalida, inicio">cf.</a><span>CAMILO FUENZALIDA<br/>THE LIVING ARCHIVE</span><nav><a href="/">Archivo</a><a href="/cuenta">Clientes</a></nav></header><main id="main">{children}</main></body></html>}
