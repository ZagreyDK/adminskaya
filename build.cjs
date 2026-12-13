process.chdir(__dirname);
const fs=require("fs"),r=n=>fs.readFileSync((n.startsWith("fonts/")?"":"src/")+n,"utf8");
const fonts=["latin","cyrillic"].map((n,i)=>'@font-face{font-family:Rubik;font-weight:300 900;src:url(data:font/woff2;base64,'+fs.readFileSync("fonts/rubik-"+n+"-wght-normal.woff2").toString("base64")+') format("woff2");'+(i?'unicode-range:U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116;':'')+'}').join("");
fs.writeFileSync('Adminskaya.html','<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Админская v1.5 · Симулятор ИТ-отдела</title><!-- Rubik\n'+r("fonts/LICENSE")+'--><style>'+fonts+r("style.css")+r('office.css')+r('defense14.css')+r('motion.css')+r('rack15.css')+r('metro.css')+'</style>'+r('shell.html')+'<script>\n"use strict";\n'+'const enWords='+r('en.json').replaceAll('<','\\u003c')+';\n'+['locale','art','music','data','stories','network','engineer','diagnose','scene','game','pace','career','crew','batch','shell','console','group','languages','defense','room','ops','motion','ui'].map(x=>r(x+'.js')).join('\n')+'\n</script></body></html>');

fs.mkdirSync('docs', {recursive:true});
fs.copyFileSync('Adminskaya.html', 'docs/index.html');
