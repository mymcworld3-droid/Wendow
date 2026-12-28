// Produce an offline single-file preview with GLB bundled as a data URI.
import { build } from 'vite';
import { readFile, writeFile, rm } from 'node:fs/promises';
await build({build:{outDir:'.standalone-build',assetsInlineLimit:10000000,emptyOutDir:true}});
let html=await readFile('.standalone-build/index.html','utf8');
for(const m of [...html.matchAll(/<script\b[^>]*src="([^"]+)"[^>]*><\/script>/g)]){
 const js=await readFile('.standalone-build/'+m[1].replace(/^\//,''),'utf8');
 html=html.replace(m[0],()=>'<script type="module">'+js.replace(/<\/script/gi,'<\\/script')+'</script>');
}
for(const m of [...html.matchAll(/<link\b[^>]*href="([^"]+\.css)"[^>]*>/g)]){
 const css=await readFile('.standalone-build/'+m[1].replace(/^\//,''),'utf8');
 html=html.replace(m[0],()=>'<style>'+css+'</style>');
}
await writeFile('Block_Animation_Preview.html',html);
await rm('.standalone-build',{recursive:true,force:true});
