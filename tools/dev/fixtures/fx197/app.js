var l=document.createElement('link');l.rel='preload';l.as='image';l.href='/assets/velho.png';document.head.appendChild(l);window.__app=1;
/* como o carrossel do Lovable: poe o src a partir do data-src */
setTimeout(function(){document.querySelectorAll('img[data-src]').forEach(function(i){i.src=i.dataset.src})},300);
