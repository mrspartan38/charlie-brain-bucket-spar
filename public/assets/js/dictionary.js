(() => {
  const form = document.querySelector('#dictForm');
  const input = document.querySelector('#dictQuery');
  const messageBox = document.querySelector('#messageDict');
  const list = document.querySelector('#listVocab');

  let searchId = 0;

  function setMessage(text) {
    messageBox.textContent = text;
  }

  function details(word) {
    const parts = [word.partOfSpeech];

    if (word.plural) {
      parts.push('plural: ' + word.plural);
    }

    if (word.source) {
      parts.push(word.source.book + ', chapter ' + word.source.chapter);
    }

    return parts.join(' \u00b7 ');
  }

  function buildItem(word, savedIds) {
    const item =
      document
        .createElement('li');

    const main =
      document
        .createElement('div');

    main.textContent = word.german + ' = ' + word.english + ' ';

    if (savedIds.has(String(word._id))) {
      main.appendChild(document.createTextNode('(saved)'));
    } else {
      const button =
        document
          .createElement('button');

      button.type = 'button';
      button.textContent = 'save';

      button.addEventListener(
        'click',
        async function () {

          const saved =
            await una.saveItem(
              'vocab',
              word._id,
              '#messageDict'
            );

          if (saved) {
            button.remove();
            main.appendChild(document.createTextNode('(saved)'));
          }

        }
      );

      main.appendChild(button);
    }

    item.appendChild(main);

    const info =
      document
        .createElement('small');

    info.className = 'd-block text-secondary';
    info.textContent = details(word);
    item.appendChild(info);

    if (word.example) {
      const example =
        document
          .createElement('small');

      example.className = 'd-block';
      example.textContent = word.example.german + ' (' + word.example.english + ')';
      item.appendChild(example);
    }

    return item;
  }

  async function savedIdsForUser() {
    try {
      const response = await fetch('/api/saves');

      if (response.status !== 200) {
        return new Set();
      }

      const saves = await response.json();

      return new Set(
        saves
          .filter(function (save) { return save.itemType === 'vocab'; })
          .map(function (save) { return String(save.itemId); })
      );
    } catch (error) {
      return new Set();
    }
  }

  async function search(query) {
    searchId += 1;

    const mine = searchId;

    setMessage('Searching...');

    let response;

    try {
      response = await fetch('/api/vocab/search?q=' + encodeURIComponent(query));
    } catch (error) {
      if (mine === searchId) {
        setMessage('Could not reach the server.');
      }

      return;
    }

    const data = await response.json().catch(function () { return {}; });

    if (mine !== searchId) {
      return;
    }

    list.textContent = '';

    if (!response.ok) {
      setMessage(data.error || 'error ' + response.status);
      return;
    }

    if (data.results.length === 0) {
      setMessage('No words match "' + query + '".');
      return;
    }

    const savedIds = await savedIdsForUser();

    if (mine !== searchId) {
      return;
    }

    data.results.forEach(function (word) {
      list.appendChild(buildItem(word, savedIds));
    });

    if (data.total > data.results.length) {
      setMessage('Showing the first ' + data.results.length + ' of ' + data.total + ' words');
    } else {
      setMessage(data.total === 1 ? '1 word found' : data.total + ' words found');
    }
  }

  function runSearch(query) {
    if (query.length < 2) {
      searchId += 1;
      list.textContent = '';
      setMessage('Type at least 2 characters.');
      return;
    }

    search(query);
  }

  // ---------- word suggestions under the search box ----------

  const SUGGESTION_LIMIT = 8;
  const SUGGESTION_DELAY = 200;

  const suggestList = document.querySelector('#dictSuggest');

  let suggestTimer = null;
  let suggestId = 0;
  let activeIndex = -1;

  // "Zug" stored with the article "der" shows as "der Zug".
  function suggestionGerman(word) {
    const article = word.article;

    if (article && !word.german.toLowerCase().startsWith(article.toLowerCase() + ' ')) {
      return article + ' ' + word.german;
    }

    return word.german;
  }

  function suggestionItems() {
    return Array.from(suggestList.children);
  }

  function closeSuggestions() {
    suggestList.hidden = true;
    suggestList.textContent = '';
    activeIndex = -1;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
  }

  function setActiveSuggestion(index) {
    const items = suggestionItems();

    items.forEach(function (item, position) {
      const isActive = position === index;

      item.classList.toggle('active', isActive);
      item.setAttribute('aria-selected', String(isActive));
    });

    activeIndex = index;

    if (items[index]) {
      input.setAttribute('aria-activedescendant', items[index].id);
    } else {
      input.removeAttribute('aria-activedescendant');
    }
  }

  function chooseSuggestion(text) {
    input.value = text.slice(0, 50);
    closeSuggestions();
    form.requestSubmit();
  }

  function showSuggestions(words) {
    suggestList.textContent = '';

    if (words.length === 0) {
      closeSuggestions();
      return;
    }

    words.forEach(function (word, position) {
      const german = suggestionGerman(word);
      const item = document.createElement('li');
      const strong = document.createElement('strong');
      const english = document.createElement('span');

      item.id = 'dictSuggest' + position;
      item.className = 'list-group-item list-group-item-action';
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', 'false');
      item.dataset.value = german;

      strong.textContent = german;
      english.className = 'search-suggest-english';
      english.textContent = word.english;

      item.appendChild(strong);
      item.appendChild(document.createTextNode(' '));
      item.appendChild(english);

      // mousedown fires before the input loses focus, so the click is not lost
      item.addEventListener('mousedown', function (event) {
        event.preventDefault();
        chooseSuggestion(german);
      });

      suggestList.appendChild(item);
    });

    suggestList.hidden = false;
    activeIndex = -1;
    input.setAttribute('aria-expanded', 'true');
  }

  async function lookUpSuggestions(query) {
    suggestId += 1;

    const mine = suggestId;
    let response;

    try {
      response = await fetch(
        '/api/vocab/search?limit=' + SUGGESTION_LIMIT + '&q=' + encodeURIComponent(query)
      );
    } catch (error) {
      closeSuggestions();
      return;
    }

    // a newer keystroke already started another lookup
    if (mine !== suggestId) {
      return;
    }

    if (!response.ok) {
      closeSuggestions();
      return;
    }

    const body = await response.json().catch(function () { return {}; });

    if (mine === suggestId) {
      showSuggestions(body.results || []);
    }
  }

  input.addEventListener('input', function () {
    const query = input.value.trim();

    window.clearTimeout(suggestTimer);

    if (query.length < 2) {
      suggestId += 1;
      closeSuggestions();
      return;
    }

    suggestTimer = window.setTimeout(function () { lookUpSuggestions(query); }, SUGGESTION_DELAY);
  });

  input.addEventListener('keydown', function (event) {
    const items = suggestionItems();

    if (event.key === 'Escape') {
      closeSuggestions();
      return;
    }

    if (suggestList.hidden || items.length === 0) {
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveSuggestion((activeIndex + 1) % items.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveSuggestion(activeIndex <= 0 ? items.length - 1 : activeIndex - 1);
    } else if (event.key === 'Enter' && activeIndex >= 0) {
      event.preventDefault();
      chooseSuggestion(items[activeIndex].dataset.value);
    }
  });

  input.addEventListener('blur', closeSuggestions);

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    // a pending lookup must not reopen the list over the results
    window.clearTimeout(suggestTimer);
    suggestId += 1;
    closeSuggestions();

    const query = input.value.trim();

    window.history.replaceState(null, '', '?q=' + encodeURIComponent(query));
    runSearch(query);
  });

  const start = new URLSearchParams(window.location.search).get('q');

  if (start) {
    input.value = start;
    runSearch(start.trim());
  } else {
    setMessage('Type a German or English word to look it up.');
    input.focus();
  }
})();