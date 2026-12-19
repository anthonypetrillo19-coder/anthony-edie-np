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

    function fail() {
      if (finished || attempt !== generation) return;
      finished = true;
      clearTimeout(timer);
      script?.remove();
      target.replaceChildren();
      status.textContent = 'The form could not load. Check your connection or browser privacy settings and try again.';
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
          onFormReady: () => {
            if (finished || attempt !== generation) return;
            finished = true;
            clearTimeout(timer);
            button.disabled = false;
            button.hidden = true;
            status.textContent = 'Professional inquiry form loaded.';
            container.querySelector('iframe')?.setAttribute('title', 'Professional inquiry form');
          }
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
