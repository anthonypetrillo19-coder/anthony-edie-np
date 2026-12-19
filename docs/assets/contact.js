(() => {
  const button = document.getElementById('load-form');
  const status = document.getElementById('form-status');
  const target = document.getElementById('hubspot-professional-form');
  if (!button || !status || !target) return;
  button.hidden = false;
  let generation = 0;

  button.addEventListener('click', () => {
    const attempt = ++generation;
    button.disabled = true;
    status.textContent = 'Loading professional inquiry form…';
    const container = document.createElement('div');
    container.id = `professional-form-attempt-${attempt}`;
    target.replaceChildren(container);
    let script;
    let finished = false;
    let timer;
    const onReady = event => {
      if (event.detail?.formId === '48bc89bf-e667-4b06-a611-2761f15f9b0e') ready();
    };
    window.addEventListener('hs-form-event:on-ready', onReady);

    function cleanup() {
      clearTimeout(timer);
      window.removeEventListener('hs-form-event:on-ready', onReady);
    }

    function ready() {
      if (finished || attempt !== generation) return;
      finished = true;
      cleanup();
      button.disabled = false;
      button.hidden = true;
      status.textContent = 'Professional inquiry form loaded.';
      container.querySelector('iframe')?.setAttribute('title', 'Professional inquiry form');
    }

    function fail() {
      if (finished || attempt !== generation) return;
      finished = true;
      cleanup();
      script?.remove();
      if (container.querySelector('iframe') || container.querySelector('form')) {
        // Some embed versions render successfully without a compatible callback.
        // Never discard an already-rendered form or any input on a timeout.
        status.textContent = 'If the form is visible below, you can complete it. Otherwise, try loading it again.';
      } else {
        target.replaceChildren();
        status.textContent = 'The form could not load. Check your connection or browser privacy settings and try again.';
      }
      button.disabled = false;
      button.textContent = 'Retry loading form';
    }

    function render() {
      if (finished || attempt !== generation) return;
      if (!window.hbspt?.forms?.create) return fail();
      try {
        window.hbspt.forms.create({
          region: 'na2',
          portalId: '248264506',
          formId: '48bc89bf-e667-4b06-a611-2761f15f9b0e',
          target: '#' + container.id,
          onFormReady: ready
        });
      } catch {
        fail();
      }
    }
    timer = setTimeout(fail, 20000);
    if (window.hbspt?.forms?.create) return render();
    script = document.createElement('script');
    script.src = 'https://js.hsforms.net/forms/embed/v2.js';
    script.async = true;
    script.onload = render;
    script.onerror = fail;
    document.head.append(script);
  });
})();
