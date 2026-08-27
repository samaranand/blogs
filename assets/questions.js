(function () {
  const list = document.getElementById('question-list');
  const filterInput = document.getElementById('question-filter');

  let questions = [];

  function render(items) {
    list.textContent = '';

    if (!items.length) {
      const li = document.createElement('li');
      li.className = 'empty';
      li.textContent = 'No questions match.';
      list.appendChild(li);
      return;
    }

    items.forEach(q => {
      const li = document.createElement('li');
      li.className = 'question-card';

      const text = document.createElement('div');
      text.className = 'question-text';
      text.textContent = q.question;
      li.appendChild(text);

      if (q.tags && q.tags.length) {
        const tagsEl = document.createElement('div');
        tagsEl.className = 'question-tags';
        q.tags.forEach(t => {
          const span = document.createElement('span');
          span.className = 'tag';
          span.textContent = t;
          tagsEl.appendChild(span);
        });
        li.appendChild(tagsEl);
      }

      list.appendChild(li);
    });
  }

  function applyFilter() {
    const term = (filterInput ? filterInput.value : '').trim().toLowerCase();
    if (!term) {
      render(questions);
      return;
    }
    render(questions.filter(q =>
      q.question.toLowerCase().includes(term) ||
      (q.tags || []).some(t => t.toLowerCase().includes(term))
    ));
  }

  fetch('/data/questions.json')
    .then(res => res.json())
    .then(data => {
      questions = data;
      render(questions);
    })
    .catch(() => {
      const li = document.createElement('li');
      li.className = 'error';
      li.textContent = 'Could not load questions.';
      list.textContent = '';
      list.appendChild(li);
    });

  if (filterInput) {
    filterInput.addEventListener('input', applyFilter);
  }
})();
