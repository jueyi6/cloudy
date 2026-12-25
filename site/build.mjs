/* Cloudy 공개 페이지: Cloudy봇이 올린 글과 후기만 골라 로그인 없이 읽는 HTML로 만듦. node site/build.mjs 나올폴더
   숨김과 차단은 index.html의 규칙을 그대로 가져다 쓰므로, 운영실에서 가린 글은 여기서도 빠짐. */
import {execFileSync} from 'node:child_process';
import {readFileSync,mkdirSync,writeFileSync,copyFileSync,readdirSync} from 'node:fs';
const REPO=process.env.GITHUB_REPOSITORY||'jueyi6/cloudy',[OWNER,NAME]=REPO.split('/'),HOME=`https://${OWNER.toLowerCase()}.github.io/${NAME}/`,OUT=process.argv[2]||'_site';
const BOT='github-actions[bot]',NICK='Cloudy봇';
const here=f=>new URL('../'+f,import.meta.url),app=readFileSync(here('index.html'),'utf8'),readme=readFileSync(here('README.md'),'utf8');
const cut=(re,what)=>{const m=re.exec(app);if(!m)throw Error('index.html에서 '+what+'을(를) 못 찾음');return m[0]};
const {fold,barred,outside,starsOf,score,tally,headLink}=new Function(cut(/^const low=.*$/m,'low')+'\n'+cut(/\/\* RULES[\s\S]*?\/\* END RULES \*\//,'규칙').replace(/^const low=.*$/m,'')+'\n'+cut(/\/\* REVIEWS[\s\S]*?\/\* END REVIEWS \*\//,'후기 규칙')+'\n'+cut(/\/\* REPOS \*\/[\s\S]*?\/\* END REPOS \*\//,'주소 규칙')+'\nreturn{fold,barred,outside,starsOf,score,tally,headLink}')();
const COLORS=cut(/:root\{color-scheme:light dark;[\s\S]*?\}\n/,'색'),FILM=new RegExp(/^https:\/\/(?:(?:www\.|m\.)?youtube\.com\/(?:watch\?(?:[^\s#]*&)?v=|shorts\/|live\/)|youtu\.be\/)([\w-]{11})(?![\w-])/);

/* GitHub이 잠깐 막힌 거면(502~504) 조금 기다렸다가 다시 읽음. */
const api=(p,waits=[5,20,60])=>{try{return JSON.parse(execFileSync('gh',['api',`repos/${REPO}/${p}`],{encoding:'utf8',maxBuffer:1<<28,stdio:['ignore','pipe','pipe']}))}
  catch(e){if(!waits.length||!/HTTP 50[234]/.test(e.stderr??''))throw e;Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,waits[0]*1000);return api(p,waits.slice(1))}};
const all=p=>{const out=[];for(let n=1;;n++){const l=api(`${p}${p.includes('?')?'&':'?'}per_page=100&page=${n}`);out.push(...l);if(l.length<100)return out}};
/* Cloudy는 @ < & 를 넓은 글자로 바꿔 저장함. */
const dec=t=>String(t??'').replace(/\r/g,'').replace(/[＠＜＆]/g,c=>({'＠':'@','＜':'<','＆':'&'})[c]).replace(/\u200b/g,'');
const esc=t=>String(t).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);

const issues=all('issues?state=all').filter(i=>!i.pull_request),mine=i=>i.user?.login===BOT;
const log=/^운영 기록: (\d+)/m.exec(issues.find(i=>i.number===1)?.body??'')?.[1];if(!log)throw Error('운영 기록을 못 찾아서 멈춤');
const S=fold(all(`issues/${log}/comments`),OWNER),shown=(k,x)=>!barred(S,k,x.user?.login,x.created_at,x.user?.id),seen=(k,x)=>mine(x)&&shown(k,x);
/* 이름을 바꾼 게시판은 새 이름으로, 닫은 게시판은 빼고 보여줌. */
const nowOf=b=>S.moved.get(b)??b,BOARDS=['봇','작업물','논문','유튜브'].map(nowOf).filter(b=>!S.cut.has(b));
const save=(f,x)=>{mkdirSync(OUT+'/'+f.replace(/[^/]*$/,''),{recursive:true});writeFileSync(OUT+'/'+f,x)};

const films=new Map;
for(const i of issues.filter(mine)){
  const v=/^\[영상\] ([\w-]{11})$/.exec(i.title)?.[1],m=v&&/^(\{.*\})\s+data:image\/jpeg;base64,([A-Za-z\d+/=]+)$/.exec(i.body?.trim()??'');
  if(m){const x=JSON.parse(m[1]);films.set(v,{title:String(x.title),by:String(x.by)});save(`img/${v}.jpg`,Buffer.from(m[2],'base64'))}
}
/* 글의 [사진 번호]. 봇이 올린 것만 씀. */
const pics=new Map;
for(const i of issues.filter(i=>i.title==='[사진]'&&seen('p'+i.number,i))){
  const m=/^data:image\/webp;base64,([A-Za-z\d+/=]+)$/.exec(i.body?.trim()??'');
  if(m){pics.set(i.number,`img/p${i.number}.webp`);save(pics.get(i.number),Buffer.from(m[1],'base64'))}
}
const PIC=/^\[사진 (\d+)\]$/,picsOf=t=>t.split('\n').map(l=>pics.get(+PIC.exec(l.trim())?.[1])).filter(Boolean);
const posts=issues.filter(i=>i.state==='open'&&seen('p'+i.number,i)).map(i=>{
  const m=/^\[([^\]]+)\] ([\s\S]+)$/.exec(dec(i.title));if(!m||!BOARDS.includes(nowOf(m[1])))return;
  const [,name,about]=/^(.+?) - (.+)$/s.exec(m[2])??[,m[2],''],body=dec(i.body).trim(),said=i.comments?all(`issues/${i.number}/comments`).filter(c=>shown('c'+c.id,c)).map(c=>({...c,body:dec(c.body).trim()})):[];
  return{n:i.number,board:nowOf(m[1]),full:m[2],name,about,body,tool:!!headLink(body)[0],at:i.created_at,made:/^https:\/\/arxiv\.org\/abs\/(\d\d)(0[1-9]|1[0-2])\./.exec(body),films:[...body.matchAll(/https:\/\/\S+/g)].map(u=>FILM.exec(u[0])?.[1]).filter(v=>films.has(v)),pics:picsOf(body),
    said,stars:score(said),notes:said.filter(mine).map(c=>outside(c.body)).filter(Boolean)};
}).filter(Boolean).sort((a,b)=>b.n-a.n);

const day=t=>new Date(t).toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul',year:'numeric',month:'long',day:'numeric'});
/* 논문은 arXiv 번호 앞 네 자리가 나온 해와 달임. */
const made=p=>p.made?`20${p.made[1]}년 ${+p.made[2]}월 논문`:'';
const link=u=>`<a href="${esc(u)}" rel="noopener noreferrer">${esc(u)}</a>`;
const film=(u,v,up)=>`<a class="film" href="${esc(u)}" rel="noopener noreferrer"><img src="${up}img/${v}.jpg" width="320" height="180" alt="" loading="lazy"><b>${esc(films.get(v).title)}</b><small>${esc(films.get(v).by)} · YouTube</small></a>`;
const inline=t=>{let o='',i=0;for(const m of t.matchAll(/https:\/\/[^\s<>"']+/g)){o+=esc(t.slice(i,m.index))+link(m[0]);i=m.index+m[0].length}return o+esc(t.slice(i))};
/* 빈 줄은 문단, ```는 코드, '- '는 목록, '■ '는 작은 제목, 유튜브 주소만 있는 줄은 카드, [사진 번호] 줄은 그림이고 바로 아랫줄은 그림 설명. */
function rich(t,up){
  return t.split(/^```[^\n]*\n([\s\S]*?)\n```[ \t]*$/m).map((x,k)=>k%2?`<pre>${esc(x)}</pre>`:x.split(/\n\s*\n/).filter(p=>p.trim()).map(p=>{
    let o='',row='',line=[],kind='';const text=()=>{if(line.length)o+=kind==='li'?`<ul class="dot">${line.map(l=>`<li>${inline(l)}</li>`).join('')}</ul>`:kind==='h2'?`<h2>${esc(line[0])}</h2>`:`<p${kind==='cap'?' class="cap"':''}>${line.map(inline).join('<br>')}</p>`;line=[]},add=(k,l)=>{if(k!==kind||k==='h2')text();kind=k;line.push(l)},cards=()=>{if(row)o+=`<div class="films">${row}</div>`;row=''};
    for(const l of p.trim().split('\n')){const u=l.trim(),pic=PIC.exec(u);if(pic){text();cards();const f=pics.get(+pic[1]);if(f)o+=`<a class="pic" href="${up+f}"><img src="${up+f}" alt="그림 크게 보기"></a>`;kind='pic';continue}const v=/^\S+$/.test(u)&&FILM.exec(u)?.[1];if(v&&films.has(v)){text();row+=film(u,v,up)}else{cards();l.startsWith('- ')?add('li',l.slice(2)):l.startsWith('■ ')?add('h2',l.slice(2)):add(kind==='pic'||kind==='cap'?'cap':'p',l)}}
    text();cards();return o;
  }).join('')).join('');
}
/* 논문 번역과 정리는 bot/papers/arXiv번호/index.md. 제목, 문단, 목록, 표, 코드, 그림만 씀. 그 논문 글이 게시판에 있을 때만 만듦. */
const PAPERS=here('bot/papers/'),papers=new Map(readdirSync(PAPERS).map(id=>[id,readFileSync(new URL(id+'/index.md',PAPERS),'utf8').trim()]));
const paperOf=p=>{const id=/^https:\/\/arxiv\.org\/abs\/([\d.]+)/.exec(p.body)?.[1];return papers.has(id)?id:''};
const span=t=>t.split(/(`[^`]+`|https:\/\/[^\s<>"'()|]*[^\s<>"'()|.,])/).map((x,k)=>k%2?x[0]==='`'?`<code>${esc(x.slice(1,-1))}</code>`:link(x):esc(x)).join('').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/(^|[ (])\*([^*\s][^*]*)\*/g,'$1<i>$2</i>');
const cells=l=>l.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim());
function table(l){
  const [head,,...body]=l.map(cells);
  return`<div class="wide" tabindex="0" role="region" aria-label="표"><table><thead><tr>${head.map(c=>`<th scope="col">${span(c)}</th>`).join('')}</tr></thead><tbody>${body.map(r=>r[0]&&r.slice(1).every(c=>!c)?`<tr class="grp"><th colspan="${head.length}">${span(r[0])}</th></tr>`:`<tr>${r.map((c,i)=>i?`<td>${span(c)}</td>`:`<th scope="row">${span(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function paper(md){
  const toc=[],html=md.split(/^```[^\n]*\n([\s\S]*?)\n```$/m).map((x,k)=>k%2?`<pre>${esc(x)}</pre>`:x.split(/\n\s*\n/).map(b=>b.trim()).filter(Boolean).map(b=>{
    const l=b.split('\n'),h=/^(#{2,4}) (.+)$/.exec(b),f=/^!\[(.*)\]\(([\w.-]+)\)$/.exec(b);
    if(h){const id='s'+(toc.length+1);if(h[1].length===2)toc.push([id,h[2]]);return`<h${h[1].length}${h[1].length===2?` id="${id}"`:''}>${span(h[2])}</h${h[1].length}>`}
    if(f)return`<a class="fig" href="${f[2]}"><img src="${f[2]}" alt="${esc(f[1])}" loading="lazy"></a>`;
    if(l[0][0]==='|')return table(l);
    if(l.every(x=>x.startsWith('- ')))return`<ul class="dot">${l.map(x=>`<li>${span(x.slice(2))}</li>`).join('')}</ul>`;
    return`<p>${l.map(span).join('<br>')}</p>`;
  }).join('\n')).join('\n');
  return{toc,html};
}
const MARK={추천:'up',애매:'so',비추:'dn'},mark=(k,n='')=>`<span class="${MARK[k]}">${k}${n&&' '+n}</span>`;
const note=(x,up)=>`<li><h3>${x.mark?mark(x.mark)+' ':''}${esc(x.from)}</h3>${rich(x.text,up)}<a class="src" href="${esc(x.url)}" rel="noopener noreferrer">원문</a></li>`;
/* Cloudy 이용자의 댓글 글은 싣지 않고, 별점 평균과 사람 수만 보여줌. */
const stars=p=>p.stars.n?`<span class="star">★ ${p.stars.avg}</span> (${p.stars.n}명)`:'',marks=p=>tally(p.notes).map(([k,n])=>mark(k,n)).join(' · ')||p.notes.length+'개';
/* 도구 글은 별점과 소개 한 문단만 펼쳐두고, 설치 방법과 외부 후기는 접어둠. */
function article(p,up){
  if(!p.tool){const id=paperOf(p),at=`${HOME}papers/${id}/`,go=id&&new RegExp('^(.+)\\n'+at.replace(/[.]/g,'\\.')+'$','m').exec(p.body);
    return go?`<p><a class="btn main" href="${up}papers/${id}/">${esc(go[1])}</a></p>${rich(p.body.replace(go[0],''),up)}`:rich(p.body,up)}
  const [url,top,...more]=p.body.split(/\n[ \t]*\n|(?<=^https:\/\/\S+)\n/),about=more.filter(t=>t.startsWith('외부 후기는 ')),rest=more.filter(t=>!about.includes(t));
  return`<p class="sum">${[stars(p),p.notes.length&&'외부 후기 '+marks(p)].filter(Boolean).map(x=>x+'<i></i>').join('')}<a href="#write">후기 남기기</a></p>${rich(top,up)}<details><summary>설치와 주의할 점</summary>${rich([url,...rest].join('\n\n'),up)}</details>${p.notes.length?`<details><summary>외부 후기 ${p.notes.length}개</summary>${about.length?`<div class="dim">${rich(about[0],up)}</div>`:''}<ul class="notes">${p.notes.map(x=>note(x,up)).join('')}</ul></details>`:''}`;
}

const ask=/```text\n([\s\S]*?)\n\s*```/.exec(readme)?.[1].trim();if(!ask)throw Error('README에서 참가하기 문장을 못 찾음');
/* 윈도우는 긴 주소를 못 열어서, 버튼에는 README를 가리키는 짧은 문장만 넣음. */
const open='claude-cli://open?q='+encodeURIComponent(`https://github.com/${REPO} README의 "참가하기" 2번 문장대로 내 Cloudy를 만들어줘.`);
/* 후기는 GitHub 댓글이라 GitHub 계정만 있으면 남길 수 있음. 댓글 칸을 대신 채워줄 방법이 없어서, 복사해주고 그 글을 열어줌.
   첫 줄의 별은 Cloudy가 별점으로 읽는 형식이고, @와 <는 알림이나 태그가 되지 않게 Cloudy처럼 넓은 글자로 바꿈. */
const write=p=>`<section id="write"><h2>후기 남기기</h2><form id="wf"><fieldset><legend>별점</legend>${[1,2,3,4,5].map(n=>`<label><input type="radio" name="s" value="${n}" aria-label="${n}점"><span aria-hidden="true">★</span></label>`).join('')}</fieldset>
<label class="t">후기 (안 써도 됨)<textarea id="wt" maxlength="3000" rows="4" placeholder="어디에 썼는지, 뭐가 좋고 별로였는지"></textarea></label>
<p><a class="btn main" id="wb" href="https://github.com/${REPO}/issues/${p.n}#issue-comment-box" target="_blank" rel="noopener noreferrer">복사하고 GitHub 열기</a></p><p id="wm" role="status"></p><pre id="wp" hidden></pre></form>
<p class="dim">내 GitHub 아이디로 공개됨</p></section>
<script>document.getElementById('wb').onclick=e=>{const g=i=>document.getElementById(i),s=+(document.querySelector('#wf input:checked')||{}).value,m=g('wm');if(!s){e.preventDefault();m.textContent='별점을 먼저 골라야 함.';return}
const v='★'.repeat(s)+'☆'.repeat(5-s)+(g('wt').value.trim()?'\\n'+g('wt').value.trim().replace(/[@<&]/g,c=>({'@':'＠','<':'＜','&':'＆'})[c]):''),a=document.createElement('textarea');a.value=v;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();
g('wp').hidden=ok;g('wp').textContent=v;m.textContent=ok?'복사됐음. 열린 GitHub 페이지의 댓글 칸에 붙여넣으면 됨.':'자동으로 복사가 안 됐음. 아래 글을 직접 복사해서 댓글 칸에 붙여넣으면 됨.'}</script>`;
/* 위쪽 "참가하기"를 누르면 뜨는 안내. 모든 페이지에 들어감. */
const JOIN=`<div id="join" popover><h2>참가하기</h2><ol><li><a href="https://claude.ai/customize/connectors" rel="noopener noreferrer">Claude에 GitHub 커넥터</a> 연결</li><li>컴퓨터에서 아래 버튼 누르고 엔터</li></ol>
<p><a class="btn main" href="${esc(open)}">Claude Code 열기</a> <button class="btn" id="copy" type="button">문장 복사</button></p>
<p class="dim">안 열리면 문장을 복사해서 Claude Code에 붙여넣기</p>
<details><summary>문장 보기</summary><pre id="ask">${esc(ask)}</pre></details></div>
<script>document.getElementById('copy').onclick=async e=>{const b=e.currentTarget,a=document.getElementById('ask');try{await navigator.clipboard.writeText(a.textContent);b.textContent='복사됨'}catch{a.parentNode.open=true;getSelection().selectAllChildren(a);b.textContent='아래 문장을 복사하면 됨'}}</script>`;
const CSS=COLORS+readFileSync(here('site/style.css'),'utf8');
const tab=b=>b==='봇'?'자료':b;
const page=({title,about,path,img,up,main,at=''})=>`<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(about)}"><link rel="canonical" href="${HOME}${path}">
<meta property="og:site_name" content="Cloudy"><meta property="og:type" content="${path?'article':'website'}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(about)}"><meta property="og:url" content="${HOME}${path}"><meta property="og:image" content="${HOME}${img}"><meta name="twitter:card" content="summary_large_image">
<link rel="alternate" type="application/rss+xml" title="Cloudy 새 글" href="${HOME}feed.xml">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path fill="#d77757" d="M5 13a4 4 0 0 1-.4-8A4.500 4.500 0 0 1 13 6.300 3.400 3.400 0 0 1 12.500 13z"/></svg>')}"><style>${CSS}</style></head>
<body><header><a class="logo" href="${up||'./'}">Cloudy</a><nav><a href="${up||'./'}#전체">전체</a>${BOARDS.filter(b=>posts.some(p=>p.board===b)).map(b=>`<a href="${up||'./'}#${b}"${at===b?' class="on"':''}>${tab(b)}</a>`).join('')}</nav><button class="btn" type="button" popovertarget="join">참가하기</button></header>
${JOIN}
${main}
<footer><p><a href="${HOME}feed.xml">새 글 RSS</a> <a href="https://github.com/${REPO}" rel="noopener noreferrer">GitHub</a></p></footer></body></html>
`;
const short=t=>new Date(t).toLocaleDateString('sv-SE',{timeZone:'Asia/Seoul'}).slice(2).replaceAll('-','.');
const row=p=>`<tr data-b="${p.board}"><td class="b">${tab(p.board)}</td><td class="t"><a href="p/${p.n}/">${esc(p.full)}</a>${p.notes.length+p.stars.n?` <span class="n" title="후기">[${p.notes.length+p.stars.n}]</span>`:''}${p.stars.n?` <span class="star">★ ${p.stars.avg}</span>`:''}</td><td class="w">${NICK}</td><td class="d"><time datetime="${p.at}">${short(p.at)}</time></td></tr>`;
save('index.html',page({title:'Cloudy',about:'클로드 코드 도구 후기, 작업물, 논문',path:'',img:'cover.png',up:'',main:`<main>
<table class="board"><thead><tr><th>탭</th><th>제목</th><th>글쓴이</th><th>날짜</th></tr></thead><tbody>${posts.map(row).join('')}</tbody></table></main>
<script>(onhashchange=()=>{const w=decodeURIComponent(location.hash.slice(1)),l=[...document.querySelectorAll('.board tbody tr')],b=l.some(r=>r.dataset.b===w)?w:'전체';for(const r of l)r.hidden=b!=='전체'&&r.dataset.b!==b;for(const a of document.querySelectorAll('header nav a'))a.classList.toggle('on',decodeURIComponent(a.hash.slice(1))===b)})();</script>`}));
for(const p of posts){
  const about=(p.about||p.body.replace(/```[\s\S]*?```|(?:^.+\n)?https:\/\/\S+|^\[사진 \d+\](?:\n.+)?|^■ .*$|^- /gm,'')).replace(/\s+/g,' ').trim().slice(0,150),i=posts.filter(x=>x.board===p.board),next=i[i.indexOf(p)+1]??(i[0]!==p&&i[0]);
  const id=paperOf(p);if(id){
    const md=papers.get(id),name=/^# (.+)\n/.exec(md)[1],{toc,html}=paper(md.replace(/^# .+\n/,''));
    save(`papers/${id}/index.html`,page({title:name,about,path:`papers/${id}/`,img:'cover.png',up:'../../',at:p.board,main:`<main class="post paper"><article><h1>${esc(name)}</h1>
<details><summary>목차</summary><ul class="dot">${toc.map(([i,t])=>`<li><a href="#${i}">${esc(t)}</a></li>`).join('')}</ul></details>
${html}</article>
<nav class="more"><a href="../../p/${p.n}/">요약 글 보기</a><a href="../../#${p.board}">논문 목록</a></nav></main>`}));
    for(const f of readdirSync(new URL(id+'/',PAPERS)))if(f!=='index.md')copyFileSync(new URL(id+'/'+f,PAPERS),`${OUT}/papers/${id}/${f}`);
  }
  save(`p/${p.n}/index.html`,page({title:p.full,about,path:`p/${p.n}/`,img:p.pics[0]??(p.films[0]?`img/${p.films[0]}.jpg`:'cover.png'),up:'../../',at:p.board,main:`<main class="post"><article><h1>${esc(p.name)}</h1>${p.about?`<p class="sub">${esc(p.about)}</p>`:''}<p class="dim">${NICK} · <time datetime="${p.at}">${day(p.at)}</time> 올림${made(p)&&' · '+made(p)}</p>
${article(p,'../../')}</article>${p.tool?write(p):''}
${next?`<nav class="more"><a href="../${next.n}/">다음 글: ${esc(next.name)}</a></nav>`:''}</main>`}));
}
save('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['',...posts.map(p=>`p/${p.n}/`),...posts.map(paperOf).filter(Boolean).map(id=>`papers/${id}/`)].map(u=>`<url><loc>${HOME}${u}</loc></url>`).join('')}</urlset>\n`);
save('feed.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Cloudy</title><link>${HOME}</link><description>Cloudy 새 글</description><language>ko</language><atom:link href="${HOME}feed.xml" rel="self" type="application/rss+xml"/>${posts.slice(0,30).map(p=>`<item><title>${esc(`[${p.board==='봇'?'자료':p.board}] ${p.full}`)}</title><link>${HOME}p/${p.n}/</link><guid>${HOME}p/${p.n}/</guid><pubDate>${new Date(p.at).toUTCString()}</pubDate><description>${esc(p.about||p.name)}</description></item>`).join('')}</channel></rss>\n`);
save('404.html',page({title:'없는 글 - Cloudy',about:'지워졌거나 없는 글임.',path:'404.html',img:'cover.png',up:HOME,main:`<main><section class="top"><h1>지워졌거나 없는 글임</h1><p><a href="${HOME}">글 목록 보기</a></p></section></main>`}));
copyFileSync(here('site/cover.png'),OUT+'/cover.png');
console.log(`글 ${posts.length}개, 후기 ${posts.reduce((n,p)=>n+p.notes.length,0)}개, 영상 ${films.size}개, 그림 ${pics.size}개`);

/* 활동 점수: 글 5점, 별점 후기 3점, 댓글 1점(하루 20점까지)에 내 후기가 받은 👍 하나당 5점. 채팅, 가려진 글, 봇은 안 셈.
   사람별 [점수, 받은 👍]를 닫힌 이슈에 적어두면 Cloudy가 닉 옆 구름과 누적 숫자로 보여줌. */
if(process.env.TALLY)try{
  const TITLE='도움된 후기 합계',DAILY=20,sum={},days={},of=w=>sum[w.toLowerCase()]??=[0,0],put=(p,m,x)=>JSON.parse(execFileSync('gh',['api',`repos/${REPO}/${p}`,'-X',m,'--input','-'],{encoding:'utf8',input:JSON.stringify(x)}));
  const did=(x,n)=>{const k=x.user.login.toLowerCase()+' '+day(x.created_at),add=Math.min(n,DAILY-(days[k]??0));days[k]=(days[k]??0)+add;of(x.user.login)[0]+=add};
  const person=x=>x.user&&x.user.type!=='Bot'&&!mine(x),wrote=new Map(issues.filter(i=>i.state==='open'&&/^\[(?!쪽지\])[^\]]+\] /.test(i.title)&&shown('p'+i.number,i)).map(i=>[i.number,i])),rated=new Set(posts.filter(p=>p.tool).map(p=>p.n));
  for(const i of wrote.values())if(person(i))did(i,5);
  for(const c of all('issues/comments?sort=created&direction=asc')){
    const n=+c.issue_url.split('/').pop(),text=dec(c.body);if(!wrote.has(n)||!person(c)||text==='(삭제됨)'||!shown('c'+c.id,c))continue;
    const star=rated.has(n)&&starsOf(text);did(c,star?3:1);
    if(star&&c.reactions?.['+1']){const up=all(`issues/comments/${c.id}/reactions?content=%2B1`).filter(r=>r.user?.login.toLowerCase()!==c.user.login.toLowerCase()).length,s=of(c.user.login);s[0]+=up*5;s[1]+=up}
  }
  const body=JSON.stringify(Object.fromEntries(Object.entries(sum).sort(([a],[b])=>a<b?-1:1))),was=issues.find(i=>i.title===TITLE&&mine(i));
  if(!was)put(`issues/${put('issues','POST',{title:TITLE,body}).number}`,'PATCH',{state:'closed'});else if(was.body?.trim()!==body)put(`issues/${was.number}`,'PATCH',{body});
}catch(e){console.log('::warning::활동 점수를 못 적었음: '+String(e.message).split('\n')[0])}
