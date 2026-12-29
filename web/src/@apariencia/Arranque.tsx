// Solo para webs estáticas: antes del primer pintado repone la última hoja que se
// guardó. React la sustituye por la suya al montar. Se renderiza en el servidor (o al
// construir), detrás de InitColorSchemeScript.

const guion = (id: string) =>
  `try{var g=JSON.parse(localStorage.getItem(${JSON.stringify(id)})||'{}').hoja;if(typeof g==='string'&&g.length<9000&&!/<|url\\(|@import/i.test(g)){var e=document.createElement('style');e.id='clon-apariencia-previa';e.textContent=g;document.head.appendChild(e)}}catch(e){}`

export const ArranqueApariencia = ({ id }: { id: string }) => <script dangerouslySetInnerHTML={{ __html: guion(id) }} />
