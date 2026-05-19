actualmente el modulo de vonfiguración y privacidad a sido implementado en el backend para soportar los requerimeintos de configuración-privacidad.md al pie de la letra, y actualmente se implementaron todas las vistas en el frontend, pero aun no ha quedado listo al 100%.

primero, apenas entro a configuración y me sale este error en consola: ReportSettings.vue:128 
 GET http://127.0.0.1:8000/api/sanctions/my 404 (Not Found)
ReportSettings.vue:131 Error al traer sanciones 
AxiosError {message: 'Request failed with status code 404', name: 'AxiosError', code: 'ERR_BAD_REQUEST', config: {…}, request: XMLHttpRequest, …}
code
: 
"ERR_BAD_REQUEST"
config
: 
{transitional: {…}, adapter: Array(3), transformRequest: Array(1), transformResponse: Array(1), timeout: 0, …}
message
: 
"Request failed with status code 404"
name
: 
"AxiosError"
request
: 
XMLHttpRequest {onreadystatechange: null, readyState: 4, timeout: 0, withCredentials: true, upload: XMLHttpRequestUpload, …}
response
: 
{data: {…}, status: 404, statusText: 'Not Found', headers: AxiosHeaders, config: {…}, …}
status
: 
404
stack
: 
"AxiosError: Request failed with status code 404\n    at settle (http://localhost:5173/node_modules/.vite/deps/axios.js?v=0c57ab5f:1257:12)\n    at XMLHttpRequest.onloadend (http://localhost:5173/node_modules/.vite/deps/axios.js?v=0c57ab5f:1606:7)\n    at Axios.request (http://localhost:5173/node_modules/.vite/deps/axios.js?v=0c57ab5f:2223:41)\n    at async loadSanctions (http://localhost:5173/src/components/Settings/ReportSettings.vue?t=1779159737100:48:22)\n    at async Promise.all (index 1)\n    at async http://localhost:5173/src/components/Settings/ReportSettings.vue?t=1779159737100:29:3"
[[Prototype]]
: 
Error