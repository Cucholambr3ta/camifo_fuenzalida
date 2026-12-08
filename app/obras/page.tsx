import assets from '@/cf-handoff/ASSETS.json';
export default function Works(){return <><small>The Living Archive</small><h1>Índice de obras.</h1><div className="grid">{assets.public.map(([id,photo,category,name])=><figure key={id}><img src={'https://images.unsplash.com/photo-'+photo+'?w=800&fm=jpg'} alt={name} loading="lazy"/><figcaption>{category} · {name}</figcaption></figure>)}</div></>}
