// gisss — navigasi, daftar isi, salin kode, highlight sederhana
(function(){
  var PAGES = [
    ['index.html','Beranda'],
    ['dasar.html','1 · Dasar & citra'],
    ['indeks.html','2 · NDVI · NDBI · NDWI'],
    ['iklim.html','3 · Hujan · suhu · polusi'],
    ['lampu-malam.html','4 · Lampu malam & populasi'],
    ['topografi.html','5 · Topografi'],
    ['bencana.html','6 · Bencana'],
    ['transportasi.html','7 · Transportasi & pergerakan'],
    ['agregasi.html','8 · Agregasi & checklist']
  ];
  var here = location.pathname.split('/').pop() || 'index.html';

  // top bar
  var bar = document.createElement('div'); bar.className = 'topbar';
  var nav = PAGES.map(function(p){
    return '<a href="'+p[0]+'"'+(p[0]===here?' class="on"':'')+'>'+p[1]+'</a>';
  }).join('');
  bar.innerHTML = '<div class="in"><a class="brand" href="index.html">gis<span>ss</span></a><nav>'+nav+'</nav></div>';
  document.body.insertBefore(bar, document.body.firstChild);
  var on = bar.querySelector('a.on'); if (on) on.scrollIntoView({inline:'center', block:'nearest'});

  // pager
  var idx = PAGES.findIndex(function(p){ return p[0]===here; });
  var pager = document.getElementById('pager');
  if (pager && idx >= 0){
    var h = '';
    if (idx > 0) h += '<a href="'+PAGES[idx-1][0]+'"><small>← Sebelumnya</small>'+PAGES[idx-1][1]+'</a>'; else h += '<span style="flex:1"></span>';
    if (idx < PAGES.length-1) h += '<a class="next" href="'+PAGES[idx+1][0]+'"><small>Berikutnya →</small>'+PAGES[idx+1][1]+'</a>';
    pager.innerHTML = h;
  }

  // TOC from h2/h3 inside sections
  var toc = document.getElementById('toc');
  if (toc){
    var html = '<div class="t">Di halaman ini</div>';
    document.querySelectorAll('main section.ch, main .partdiv').forEach(function(s){
      if (s.classList.contains('partdiv')){
        html += '<div class="t" style="margin-top:14px">'+s.querySelector('span').textContent+' · '+s.querySelector('h2').textContent+'</div>';
        return;
      }
      var h2 = s.querySelector('h2'); if (!h2 || !s.id) return;
      html += '<a href="#'+s.id+'">'+h2.textContent+'</a>';
      s.querySelectorAll('h3[id]').forEach(function(h3){
        html += '<a class="sub" href="#'+h3.id+'">'+h3.textContent.replace(/^\d+/, '').trim()+'</a>';
      });
    });
    toc.innerHTML = html;
    var links = [].slice.call(toc.querySelectorAll('a'));
    var obs = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting){
        links.forEach(function(l){ l.classList.toggle('on', l.getAttribute('href')==='#'+e.target.id); });
      }});
    }, {rootMargin:'-15% 0px -75% 0px'});
    document.querySelectorAll('main section.ch[id], main h3[id]').forEach(function(el){ obs.observe(el); });
  }

  // highlight + copy
  function esc(s){ return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  var KW = /\b(var|function|return|if|else|for|while|import|from|as|def|async|await|with|in|not|and|or|True|False|None|null|true|false|break|new|const|let)\b/g;
  function hl(src, lang){
    var out = '', re = lang==='py'
      ? /(#[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')/g
      : /(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')/g;
    var last = 0, m;
    while ((m = re.exec(src))){
      out += esc(src.slice(last, m.index)).replace(KW, '<span class="k">$1</span>');
      out += m[1] ? '<span class="c">'+esc(m[1])+'</span>' : '<span class="s">'+esc(m[2])+'</span>';
      last = re.lastIndex;
    }
    return out + esc(src.slice(last)).replace(KW, '<span class="k">$1</span>');
  }
  document.querySelectorAll('pre > code').forEach(function(c){
    var lang = c.className.indexOf('py') >= 0 ? 'py' : 'js';
    c.innerHTML = hl(c.textContent.replace(/^\n/, ''), lang);
    var pre = c.parentNode, box = document.createElement('div'); box.className = 'codebox';
    pre.parentNode.insertBefore(box, pre); box.appendChild(pre);
    var b = document.createElement('button'); b.className = 'copy'; b.textContent = 'Salin';
    b.onclick = function(){ navigator.clipboard.writeText(c.textContent).then(function(){
      b.textContent = 'Tersalin'; setTimeout(function(){ b.textContent = 'Salin'; }, 1400); }); };
    box.appendChild(b);
  });
})();
