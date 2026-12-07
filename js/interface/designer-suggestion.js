// Formulário de indicação exibido quando a pesquisa não encontra um designer.
(() => {
  const dialog = document.getElementById('suggest-designer-dialog');
  const form = document.getElementById('suggest-designer-form');
  const result = document.getElementById('suggest-designer-result');
  const submit = form?.querySelector('.profile-request-submit');
  if (!dialog || !form || !result || !submit) return;

  const config = window.BLACKVIS_EMAILJS;
  const directEmailEnabled = Boolean(config?.serviceId && config?.templateId && config?.publicKey);
  if (!directEmailEnabled) {
    document.getElementById('suggest-designer-explanation').textContent =
      'Seu aplicativo de e-mail abrirá com a indicação pronta para você enviar.';
  }

  window.openDesignerSuggestion = (searchedName = '') => {
    form.reset();
    form.hidden = false;
    result.hidden = true;
    result.textContent = '';
    submit.disabled = false;
    submit.textContent = directEmailEnabled ? 'Enviar indicação' : 'Preparar e-mail';
    form.elements.designer.value = searchedName.trim().slice(0, 120);
    dialog.showModal();
    form.elements.designer.focus();
  };

  document.getElementById('suggest-designer-close')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const fields = new FormData(form);
    const designer = String(fields.get('designer') || '').trim();
    const social = String(fields.get('social') || '').trim();
    const senderEmail = String(fields.get('email') || '').trim();
    const note = String(fields.get('message') || '').trim();
    if (!designer) {
      form.elements.designer.focus();
      return;
    }
    const title = 'Indicação de designer BLACKVIS';
    const body = [
      `Designer indicado: ${designer}`,
      `Rede social ou site: ${social || 'Não informado'}`,
      `E-mail de quem indicou: ${senderEmail || 'Não informado'}`,
      '',
      'Mensagem:',
      note || 'Não informada'
    ].join('\n');

    if (!directEmailEnabled) {
      window.location.href = `mailto:blackvisesdi@gmail.com?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
      return;
    }

    submit.disabled = true;
    submit.textContent = 'Enviando…';
    result.hidden = true;
    try {
      const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: config.serviceId,
          template_id: config.templateId,
          user_id: config.publicKey,
          template_params: {
            title,
            message: body,
            kind: 'indicação',
            name: designer,
            profile: designer,
            social,
            email: senderEmail || 'blackvisesdi@gmail.com'
          }
        })
      });
      if (!response.ok) throw new Error(`EmailJS respondeu ${response.status}`);
      form.hidden = true;
      result.textContent = 'Indicação enviada. Obrigado por contribuir com o acervo!';
      result.hidden = false;
    } catch (error) {
      console.error('Falha ao enviar a indicação:', error);
      result.textContent = 'Não foi possível enviar a indicação. Confira sua conexão e tente novamente.';
      result.hidden = false;
      submit.disabled = false;
      submit.textContent = 'Enviar indicação';
    }
  });
})();
