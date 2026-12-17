declare global {
 interface Window { spudAssets?:Record<string,string> }
}
const embedded=window.spudAssets
export function asset(url:string) {
 const data=embedded?.[url]
 if(!embedded||!data)return url
 if(!data.startsWith('data:'))return data
 const comma=data.indexOf(',')
 const bytes=Uint8Array.from(atob(data.slice(comma+1)),c=>c.charCodeAt(0))
 const type=data.slice(5,data.indexOf(';'))
 return embedded[url]=URL.createObjectURL(new Blob([bytes],{type}))
}
