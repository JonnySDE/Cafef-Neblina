(() => {
  'use strict';

  const DRINKS = [
    {
      id: 'cortado',
      indexLabel: '01/03',
      watermark: 'NIEBLA',
      name: 'CORTADO DE NIEBLA',
      notes: 'Espresso doble de Altos de Chiapas, leche cremosa y cacao tostado.',
      serve: 'Caliente · 160 ml',
      price: '$68 MXN · Provisional',
      stageBg: '#C9451A',
      stageDeep: '#8E2E0F',
      stampInk: '#1D4ED8',
    },
    {
      id: 'tonico',
      indexLabel: '02/03',
      watermark: 'CAFETO',
      name: 'TÓNICO DE CAFETO',
      notes: 'Cold brew lavado de Sierra Madre sobre tónica, naranja agria y romero.',
      serve: 'Frío · 320 ml',
      price: '$76 MXN · Provisional',
      stageBg: '#1B6649',
      stageDeep: '#104430',
      stampInk: '#D49B1A',
    },
    {
      id: 'olla',
      indexLabel: '03/03',
      watermark: 'DE OLLA',
      name: 'LATTE DE OLLA & PILONCILLO',
      notes: 'Espresso de altura con piloncillo chiapaneco, canela y leche vaporizada.',
      serve: 'Caliente · 260 ml',
      price: '$74 MXN · Provisional',
      stageBg: '#2B2E83',
      stageDeep: '#1A1D57',
      stampInk: '#D94E1F',
    },
  ];

  const ROUTES = {
    plaza: {
      info: '4 min caminando (320 m) por Andador Real de Guadalupe · Ruta estimada provisional.',
      focus: { x: 40, y: -12, scale: 1.12 },
    },
    arco: {
      info: '7 min caminando (560 m) por Av. Vicente Guerrero y Real de Guadalupe · Ruta provisional.',
      focus: { x: 26, y: 18, scale: 1.12 },
    },
    iglesia: {
      info: '5 min caminando (410 m) bajando por Andador Real de Guadalupe · Ruta provisional.',
      focus: { x: -42, y: 14, scale: 1.12 },
    },
  };

  const root = document.documentElement;
  const stageEl = document.getElementById('drink-stage');
  const bgBase = document.getElementById('stage-bg-base');
  const bgWipe = document.getElementById('stage-bg-wipe');
  const watermarkEl = document.getElementById('stage-watermark');
  const editionEl = document.getElementById('stage-edition');
  const ledgerEl = document.getElementById('drink-ledger');
  const drinkNameEl = document.getElementById('drink-name');
  const drinkNotesEl = document.getElementById('drink-notes');
  const drinkServeEl = document.getElementById('drink-serve');
  const drinkPriceEl = document.getElementById('drink-price');
  const seals = Array.from(document.querySelectorAll('.brand-seal-svg'));
  const decos = Array.from(document.querySelectorAll('.botanical-deco'));
  const figures = Array.from(document.querySelectorAll('.drink-figure'));
  const pills = Array.from(document.querySelectorAll('.drink-pill'));
  const prevBtn = document.getElementById('prev-drink');
  const nextBtn = document.getElementById('next-drink');

  const hasGsap = typeof window.gsap !== 'undefined';
  let activeIndex = 0;
  let sealAngle = 0;
  let isMobileViewport = window.matchMedia('(max-width: 767px)').matches;
  let isTabletViewport = window.matchMedia('(min-width: 768px) and (max-width: 1100px)').matches;
  let prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let activeTimeline = null;

  // Posiciones del abanico de bebidas (protagonista grande sin chocar con el titular)
  function getSlotProps(slot) {
    if (isMobileViewport) {
      if (slot === 'center') {
        return { x: 0, y: 0, xPercent: 0, yPercent: 18, scale: 1.0, rotation: 0, opacity: 1, zIndex: 6 };
      }
      if (slot === 'right') {
        return { x: 0, y: 0, xPercent: 72, yPercent: 25, scale: 0.62, rotation: 9, opacity: 0.72, zIndex: 2 };
      }
      return { x: 0, y: 0, xPercent: -72, yPercent: 25, scale: 0.62, rotation: -9, opacity: 0.72, zIndex: 2 };
    }

    if (isTabletViewport) {
      if (slot === 'center') {
        return { x: 0, y: 0, xPercent: 14, yPercent: 10, scale: 1.02, rotation: 0, opacity: 1, zIndex: 6 };
      }
      if (slot === 'right') {
        return { x: 0, y: 0, xPercent: 84, yPercent: 18, scale: 0.68, rotation: 8, opacity: 0.76, zIndex: 2 };
      }
      return { x: 0, y: 0, xPercent: -58, yPercent: 22, scale: 0.66, rotation: -8, opacity: 0.72, zIndex: 2 };
    }

    // Escritorio 1440x900: bebida protagonista enorme en centro-derecha integrándose con el titular
    if (slot === 'center') {
      return { x: 0, y: 0, xPercent: 16, yPercent: 5, scale: 1.06, rotation: 0, opacity: 1, zIndex: 6 };
    }
    if (slot === 'right') {
      return { x: 0, y: 0, xPercent: 98, yPercent: 14, scale: 0.7, rotation: 8.5, opacity: 0.82, zIndex: 2 };
    }
    return { x: 0, y: 0, xPercent: -66, yPercent: 24, scale: 0.66, rotation: -8.5, opacity: 0.78, zIndex: 2 };
  }

  function getSlotForIndex(itemIndex, currentIndex) {
    if (itemIndex === currentIndex) return 'center';
    const nextIdx = (currentIndex + 1) % DRINKS.length;
    if (itemIndex === nextIdx) return 'right';
    return 'left';
  }

  function applyPalette(drink) {
    root.style.setProperty('--stage-bg', drink.stageBg);
    root.style.setProperty('--stage-deep', drink.stageDeep);
    root.style.setProperty('--stamp-ink', drink.stampInk);
    document.body.dataset.drink = drink.id;
  }

  function updateText(drink) {
    editionEl.textContent = isMobileViewport ? drink.indexLabel : `BEBIDAS DE LA CASA · ${drink.indexLabel}`;
    watermarkEl.textContent = drink.watermark;
    drinkNameEl.textContent = drink.name;
    drinkNotesEl.textContent = drink.notes;
    drinkServeEl.textContent = drink.serve;
    drinkPriceEl.textContent = drink.price;
  }

  function syncAriaAndPills(index) {
    figures.forEach((fig, i) => {
      const isCurrent = i === index;
      fig.classList.toggle('is-active', isCurrent);
      fig.setAttribute('aria-pressed', String(isCurrent));
    });

    pills.forEach((pill, i) => {
      const isCurrent = i === index;
      pill.classList.toggle('is-active', isCurrent);
      pill.setAttribute('aria-selected', String(isCurrent));
    });
  }

  function layoutDeckImmediate(index) {
    if (!hasGsap) return;
    figures.forEach((fig, i) => {
      const slot = getSlotForIndex(i, index);
      gsap.set(fig, getSlotProps(slot));
    });
  }

  function switchDrink(targetIndex, explicitDirection) {
    const normalized = (targetIndex + DRINKS.length) % DRINKS.length;
    if (normalized === activeIndex) return;

    const prevIndex = activeIndex;
    const prevDrink = DRINKS[prevIndex];
    const nextDrink = DRINKS[normalized];

    let direction = explicitDirection;
    if (!direction) {
      const forwardDist = (normalized - prevIndex + DRINKS.length) % DRINKS.length;
      direction = forwardDist === 1 ? 1 : -1;
    }

    activeIndex = normalized;
    syncAriaAndPills(normalized);

    if (!hasGsap || prefersReducedMotion) {
      applyPalette(nextDrink);
      bgBase.style.backgroundColor = nextDrink.stageBg;
      updateText(nextDrink);
      if (hasGsap) {
        layoutDeckImmediate(normalized);
        gsap.fromTo(ledgerEl, { opacity: 0.45 }, { opacity: 1, duration: 0.18, ease: 'power1.out' });
      }
      return;
    }

    if (activeTimeline) {
      activeTimeline.kill();
    }

    applyPalette(nextDrink);

    bgBase.style.backgroundColor = prevDrink.stageBg;
    bgWipe.style.backgroundColor = nextDrink.stageBg;

    const wipeStart = direction > 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)';
    const wipeEnd = 'inset(0% 0% 0% 0%)';

    const incomingFig = figures[normalized];
    const incomingAccent = incomingFig.querySelector('[data-layer="accent"]');
    const incomingSteam = incomingFig.querySelector('[data-layer="steam"]');

    sealAngle += direction * 90;

    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete: () => {
        bgBase.style.backgroundColor = nextDrink.stageBg;
        gsap.set(bgWipe, { clipPath: 'inset(0% 100% 0% 0%)' });
      },
    });

    activeTimeline = tl;

    // 1. Cortina cromática del escaparate
    tl.fromTo(
      bgWipe,
      { clipPath: wipeStart },
      { clipPath: wipeEnd, duration: 0.56, ease: 'power4.inOut' },
      0
    );

    // 2. Marca de agua monumental interior
    tl.to(
      watermarkEl,
      {
        x: -direction * 52,
        opacity: 0,
        duration: 0.2,
        ease: 'power2.in',
        onComplete: () => {
          watermarkEl.textContent = nextDrink.watermark;
        },
      },
      0
    ).fromTo(
      watermarkEl,
      { x: direction * 64, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.44, ease: 'power3.out' },
      0.22
    );

    // 3. Relevo coreografiado en arco de las 3 bebidas SVG
    figures.forEach((fig, i) => {
      const targetSlot = getSlotForIndex(i, normalized);
      const targetProps = getSlotProps(targetSlot);

      if (targetSlot === 'center') {
        gsap.set(fig, { zIndex: 6 });
        tl.to(
          fig,
          {
            x: 0,
            y: 0,
            xPercent: targetProps.xPercent,
            yPercent: targetProps.yPercent - 6,
            scale: targetProps.scale * 1.04,
            rotation: -direction * 3.2,
            opacity: 1,
            duration: 0.34,
            ease: 'power3.out',
          },
          0.06
        ).to(
          fig,
          {
            yPercent: targetProps.yPercent,
            scale: targetProps.scale,
            rotation: 0,
            duration: 0.34,
            ease: 'back.out(1.5)',
          },
          0.34
        );
      } else {
        gsap.set(fig, { zIndex: 2 });
        tl.to(
          fig,
          {
            ...targetProps,
            duration: 0.52,
            ease: 'power3.inOut',
          },
          0.04
        );
      }
    });

    // 4. Inercia secundaria en guarnición y vapor
    if (incomingAccent) {
      tl.fromTo(
        incomingAccent,
        { y: 12, rotation: -direction * 9, scale: 0.92 },
        { y: 0, rotation: 0, scale: 1, duration: 0.52, ease: 'back.out(1.8)' },
        0.22
      );
    }

    if (incomingSteam) {
      tl.fromTo(
        incomingSteam,
        { y: 14, opacity: 0.25 },
        { y: 0, opacity: 1, duration: 0.54, ease: 'power2.out' },
        0.24
      );
    }

    // 5. Sellos circulares de Café Neblina acoplados al cambio
    if (seals.length) {
      tl.to(
        seals,
        {
          rotation: sealAngle,
          duration: 0.62,
          ease: 'back.out(1.35)',
        },
        0.04
      );
    }

    // 6. Retroceso elástico en motivos botánicos
    if (decos.length) {
      tl.to(
        decos,
        {
          x: -direction * 8,
          rotation: -direction * 8,
          duration: 0.22,
          ease: 'power2.out',
        },
        0.06
      ).to(
        decos,
        {
          x: 0,
          rotation: 0,
          duration: 0.46,
          ease: 'elastic.out(1, 0.55)',
        },
        0.28
      );
    }

    // 7. Relevo de ficha con micro-desenfoque
    tl.to(
      ledgerEl,
      {
        opacity: 0.35,
        y: 6,
        filter: 'blur(2px)',
        duration: 0.16,
        ease: 'power2.in',
        onComplete: () => {
          updateText(nextDrink);
        },
      },
      0.04
    ).to(
      ledgerEl,
      {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.3,
        ease: 'power3.out',
        clearProps: 'filter,transform',
      },
      0.22
    );
  }

  // Configuración responsive y prefers-reduced-motion con gsap.matchMedia()
  if (hasGsap) {
    const mm = gsap.matchMedia();

    mm.add(
      {
        isMobile: '(max-width: 767px)',
        isTablet: '(min-width: 768px) and (max-width: 1100px)',
        isDesktop: '(min-width: 1101px)',
        reduceMotion: '(prefers-reduced-motion: reduce)',
        finePointer: '(hover: hover) and (pointer: fine)',
      },
      (context) => {
        const { isMobile, isTablet, reduceMotion, finePointer } = context.conditions;
        isMobileViewport = isMobile;
        isTabletViewport = isTablet;
        prefersReducedMotion = reduceMotion;

        applyPalette(DRINKS[activeIndex]);
        bgBase.style.backgroundColor = DRINKS[activeIndex].stageBg;
        updateText(DRINKS[activeIndex]);
        layoutDeckImmediate(activeIndex);

        let steamLoop = null;
        if (!reduceMotion) {
          steamLoop = gsap.to('.svg-layer-steam', {
            y: -4,
            duration: 2.4,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
            stagger: 0.35,
          });
        }

        let cleanupPointer = null;
        if (finePointer && !reduceMotion && stageEl) {
          const onMove = (event) => {
            const rect = stageEl.getBoundingClientRect();
            const relX = (event.clientX - rect.left) / rect.width - 0.5;
            const relY = (event.clientY - rect.top) / rect.height - 0.5;
            const activeFig = figures[activeIndex];
            if (!activeFig) return;

            gsap.to(activeFig, {
              x: relX * 16,
              y: relY * 9,
              rotation: relX * 3.5,
              duration: 0.45,
              ease: 'power3.out',
              overwrite: 'auto',
            });
          };

          const onLeave = () => {
            const activeFig = figures[activeIndex];
            if (!activeFig) return;
            gsap.to(activeFig, {
              x: 0,
              y: 0,
              rotation: 0,
              duration: 0.55,
              ease: 'power3.out',
              overwrite: 'auto',
            });
          };

          stageEl.addEventListener('pointermove', onMove);
          stageEl.addEventListener('pointerleave', onLeave);

          cleanupPointer = () => {
            stageEl.removeEventListener('pointermove', onMove);
            stageEl.removeEventListener('pointerleave', onLeave);
          };
        }

        return () => {
          if (steamLoop) steamLoop.kill();
          if (cleanupPointer) cleanupPointer();
        };
      }
    );
  } else {
    applyPalette(DRINKS[0]);
    updateText(DRINKS[0]);
  }

  // Eventos del escaparate
  prevBtn.addEventListener('click', () => switchDrink(activeIndex - 1, -1));
  nextBtn.addEventListener('click', () => switchDrink(activeIndex + 1, 1));

  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      switchDrink(Number(pill.dataset.selectDrink));
    });
  });

  figures.forEach((fig) => {
    fig.addEventListener('click', () => {
      const idx = Number(fig.dataset.index);
      if (idx !== activeIndex) switchDrink(idx);
    });
  });

  stageEl.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      switchDrink(activeIndex + 1, 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      switchDrink(activeIndex - 1, -1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      switchDrink(0, -1);
    } else if (event.key === 'End') {
      event.preventDefault();
      switchDrink(DRINKS.length - 1, 1);
    }
  });

  // Gesto swipe táctil para móvil
  let touchStartX = 0;
  let touchStartY = 0;
  let touchStartTime = 0;

  stageEl.addEventListener(
    'touchstart',
    (event) => {
      if (event.touches.length !== 1) return;
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
      touchStartTime = Date.now();
    },
    { passive: true }
  );

  stageEl.addEventListener(
    'touchend',
    (event) => {
      if (!event.changedTouches.length) return;
      const dx = event.changedTouches[0].clientX - touchStartX;
      const dy = event.changedTouches[0].clientY - touchStartY;
      const elapsed = Math.max(Date.now() - touchStartTime, 1);
      const velocity = Math.abs(dx) / elapsed;

      if (Math.abs(dx) > Math.abs(dy) && (Math.abs(dx) > 34 || velocity > 0.25)) {
        switchDrink(dx < 0 ? activeIndex + 1 : activeIndex - 1, dx < 0 ? 1 : -1);
      }
    },
    { passive: true }
  );

  // ==========================================================================
  // Paneles laterales: Menú con filtros e imágenes + Mapa interactivo
  // ==========================================================================

  const backdrop = document.getElementById('drawer-backdrop');
  const drawers = {
    menu: document.getElementById('drawer-menu'),
    location: document.getElementById('drawer-location'),
  };

  let openDrawerKey = null;
  let lastTriggerEl = null;

  function openDrawer(key, triggerEl) {
    const drawer = drawers[key];
    if (!drawer) return;

    if (openDrawerKey && openDrawerKey !== key) {
      closeDrawer(false);
    }

    lastTriggerEl = triggerEl || document.activeElement;
    openDrawerKey = key;

    backdrop.hidden = false;
    drawer.hidden = false;

    requestAnimationFrame(() => {
      backdrop.classList.add('is-open');
      drawer.classList.add('is-open');
      const closeBtn = drawer.querySelector('[data-close-drawer]');
      if (closeBtn) closeBtn.focus();
      if (key === 'location') {
        selectMapRoute(activeRouteKey, false);
      }
    });
  }

  function closeDrawer(restoreFocus = true) {
    if (!openDrawerKey) return;
    const drawer = drawers[openDrawerKey];
    openDrawerKey = null;

    backdrop.classList.remove('is-open');
    drawer.classList.remove('is-open');

    window.setTimeout(() => {
      if (!openDrawerKey) backdrop.hidden = true;
      drawer.hidden = true;
    }, prefersReducedMotion ? 120 : 280);

    if (restoreFocus && lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  document.querySelectorAll('[data-open-drawer]').forEach((btn) => {
    btn.addEventListener('click', () => openDrawer(btn.dataset.openDrawer, btn));
  });

  document.querySelectorAll('[data-close-drawer]').forEach((btn) => {
    btn.addEventListener('click', () => closeDrawer(true));
  });

  backdrop.addEventListener('click', () => closeDrawer(true));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && openDrawerKey) {
      event.preventDefault();
      closeDrawer(true);
    }
  });

  // Filtros de categorías del menú
  const filterChips = Array.from(document.querySelectorAll('[data-menu-filter]'));
  const menuCards = Array.from(document.querySelectorAll('.menu-card'));

  filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const cat = chip.dataset.menuFilter;
      filterChips.forEach((c) => {
        const isOn = c === chip;
        c.classList.toggle('is-active', isOn);
        c.setAttribute('aria-pressed', String(isOn));
      });
      menuCards.forEach((card) => {
        card.hidden = cat !== 'all' && card.dataset.category !== cat;
      });
    });
  });

  // Saltar a bebida del escaparate desde el menú
  document.querySelectorAll('[data-jump-drink]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.jumpDrink);
      closeDrawer(false);
      switchDrink(idx);
      stageEl.focus();
    });
  });

  // ==========================================================================
  // Mapa interactivo cartográfico (zoom, arrastre y rutas peatonales animadas)
  // ==========================================================================

  const mapCanvas = document.getElementById('map-canvas');
  const mapViewport = document.getElementById('map-viewport');
  const zoomInBtn = document.getElementById('map-zoom-in');
  const zoomOutBtn = document.getElementById('map-zoom-out');
  const resetMapBtn = document.getElementById('map-reset');
  const routeButtons = Array.from(document.querySelectorAll('[data-route]'));
  const landmarkNodes = Array.from(document.querySelectorAll('[data-landmark]'));
  const routeInfoEl = document.getElementById('map-route-info');

  const mapState = { x: 0, y: 0, scale: 1 };
  let activeRouteKey = 'plaza';
  let isPanning = false;
  let panStartX = 0;
  let panStartY = 0;
  let panOriginX = 0;
  let panOriginY = 0;

  function clampMap(x, y, scale) {
    const maxPanX = 110 * scale;
    const maxPanY = 70 * scale;
    return {
      x: Math.max(-maxPanX, Math.min(maxPanX, x)),
      y: Math.max(-maxPanY, Math.min(maxPanY, y)),
      scale: Math.max(0.85, Math.min(2.1, scale)),
    };
  }

  function applyMapTransform(animate = true) {
    const clamped = clampMap(mapState.x, mapState.y, mapState.scale);
    mapState.x = clamped.x;
    mapState.y = clamped.y;
    mapState.scale = clamped.scale;

    if (hasGsap && animate && !prefersReducedMotion) {
      gsap.to(mapViewport, {
        x: mapState.x,
        y: mapState.y,
        scale: mapState.scale,
        svgOrigin: '260 155',
        duration: 0.38,
        ease: 'power3.out',
      });
    } else if (hasGsap) {
      gsap.set(mapViewport, {
        x: mapState.x,
        y: mapState.y,
        scale: mapState.scale,
        svgOrigin: '260 155',
      });
    } else {
      mapViewport.setAttribute(
        'transform',
        `translate(${mapState.x} ${mapState.y}) scale(${mapState.scale})`
      );
    }
  }

  function selectMapRoute(key, shouldFocus = true) {
    const cfg = ROUTES[key];
    if (!cfg) return;
    activeRouteKey = key;

    routeButtons.forEach((btn) => {
      const on = btn.dataset.route === key;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });

    document.querySelectorAll('.map-route-path').forEach((pathEl) => {
      const isTarget = pathEl.id === `route-${key}`;
      pathEl.classList.toggle('is-active', isTarget);
      if (isTarget && hasGsap && !prefersReducedMotion) {
        gsap.fromTo(
          pathEl,
          { strokeDashoffset: 80 },
          { strokeDashoffset: 0, duration: 0.75, ease: 'power2.out' }
        );
      }
    });

    if (routeInfoEl) {
      routeInfoEl.textContent = cfg.info;
    }

    if (shouldFocus) {
      mapState.x = cfg.focus.x;
      mapState.y = cfg.focus.y;
      mapState.scale = cfg.focus.scale;
      applyMapTransform(true);
    }
  }

  if (zoomInBtn && zoomOutBtn && resetMapBtn && mapCanvas) {
    zoomInBtn.addEventListener('click', () => {
      mapState.scale += 0.28;
      applyMapTransform(true);
    });

    zoomOutBtn.addEventListener('click', () => {
      mapState.scale -= 0.28;
      applyMapTransform(true);
    });

    resetMapBtn.addEventListener('click', () => {
      mapState.x = 0;
      mapState.y = 0;
      mapState.scale = 1;
      applyMapTransform(true);
    });

    routeButtons.forEach((btn) => {
      btn.addEventListener('click', () => selectMapRoute(btn.dataset.route, true));
    });

    landmarkNodes.forEach((node) => {
      node.addEventListener('click', () => selectMapRoute(node.dataset.landmark, true));
    });

    // Arrastre interactivo del mapa (mouse y touch mediante Pointer Events)
    mapCanvas.addEventListener('pointerdown', (event) => {
      if (event.target.closest('.map-landmark')) return;
      isPanning = true;
      mapCanvas.classList.add('is-dragging');
      mapCanvas.setPointerCapture(event.pointerId);
      panStartX = event.clientX;
      panStartY = event.clientY;
      panOriginX = mapState.x;
      panOriginY = mapState.y;
    });

    mapCanvas.addEventListener('pointermove', (event) => {
      if (!isPanning) return;
      const dx = event.clientX - panStartX;
      const dy = event.clientY - panStartY;
      mapState.x = panOriginX + dx;
      mapState.y = panOriginY + dy;
      applyMapTransform(false);
    });

    const stopPan = () => {
      if (!isPanning) return;
      isPanning = false;
      mapCanvas.classList.remove('is-dragging');
    };

    mapCanvas.addEventListener('pointerup', stopPan);
    mapCanvas.addEventListener('pointercancel', stopPan);
  }

  // Copiar dirección provisional
  const copyAddressBtn = document.getElementById('copy-address-btn');
  const addressTextEl = document.getElementById('address-text');
  const copyFeedbackEl = document.getElementById('copy-feedback');

  if (copyAddressBtn && addressTextEl && copyFeedbackEl) {
    copyAddressBtn.addEventListener('click', async () => {
      const text = addressTextEl.textContent.trim();
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
          copyFeedbackEl.textContent = 'Dirección provisional copiada al portapapeles.';
        } else {
          copyFeedbackEl.textContent = 'Copia manualmente la dirección provisional mostrada arriba.';
        }
      } catch {
        copyFeedbackEl.textContent = 'No se pudo copiar automáticamente; puedes seleccionarla arriba.';
      }
    });
  }
})();
