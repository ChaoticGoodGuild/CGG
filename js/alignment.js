/*
 * Chaotic Good Guild – Alignment Test logic
 *
 * This module drives the interactive alignment test. It loads a set of
 * questions, presents them one at a time, records responses, shows
 * progress and reveals a simple result after an email is submitted.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Define the 30 questions: 28 substantive items + 2 attention checks.
  // In the future these will be replaced with actual prompts and scored
  // according to a bespoke algorithm. For now we use placeholders.
  const questions = [];
  for (let i = 1; i <= 28; i++) {
    questions.push({ text: `Placeholder statement ${i}.`, key: `q${i}` });
  }
  // Attention check: instruct participants clearly
  questions.push({ text: 'Attention check: please select “Strongly Agree”.', key: 'attn1', attention: true });
  questions.push({ text: 'Attention check: please select “Strongly Disagree”.', key: 'attn2', attention: true });

  let current = 0;
  const answers = {};
  const questionContainer = document.getElementById('questionContainer');
  const navButtons = document.getElementById('navigationButtons');
  const progressBar = document.getElementById('progressBar');
  const emailGate = document.getElementById('emailGate');
  const resultsContainer = document.getElementById('resultsContainer');

  function renderQuestion() {
    // Clear existing content
    questionContainer.innerHTML = '';
    navButtons.innerHTML = '';

    if (current < questions.length) {
      const q = questions[current];
      const card = document.createElement('div');
      card.className = 'question-card';

      // Question heading
      const h2 = document.createElement('h2');
      h2.textContent = `Question ${current + 1} of ${questions.length}`;
      card.appendChild(h2);

      // Question text
      const p = document.createElement('p');
      p.textContent = q.text;
      card.appendChild(p);

      // Option list
      const optionsDiv = document.createElement('div');
      optionsDiv.className = 'options';
      const optionLabels = [
        { value: 1, label: 'Strongly Disagree' },
        { value: 2, label: 'Disagree' },
        { value: 3, label: 'Agree' },
        { value: 4, label: 'Strongly Agree' },
      ];
      optionLabels.forEach(opt => {
        const inputId = `${q.key}_${opt.value}`;
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = q.key;
        input.id = inputId;
        input.value = opt.value;
        // Pre-select previously chosen answer if exists
        if (answers[q.key] && answers[q.key] === opt.value) {
          input.checked = true;
        }
        const label = document.createElement('label');
        label.setAttribute('for', inputId);
        label.textContent = opt.label;
        optionsDiv.appendChild(input);
        optionsDiv.appendChild(label);
      });
      card.appendChild(optionsDiv);

      questionContainer.appendChild(card);

      // Navigation buttons
      if (current > 0) {
        const backBtn = document.createElement('button');
        backBtn.className = 'btn btn-secondary';
        backBtn.textContent = 'Back';
        backBtn.onclick = () => {
          // Persist current answer before going back
          storeAnswer();
          current -= 1;
          updateProgress();
          renderQuestion();
        };
        navButtons.appendChild(backBtn);
      }

      const nextBtn = document.createElement('button');
      nextBtn.className = 'btn btn-primary';
      nextBtn.textContent = current === questions.length - 1 ? 'Next' : 'Next';
      nextBtn.onclick = () => {
        if (!storeAnswer()) {
          alert('Please select an option to proceed.');
          return;
        }
        if (current < questions.length - 1) {
          current += 1;
          updateProgress();
          renderQuestion();
        } else {
          // All questions answered; show the email gate
          questionContainer.style.display = 'none';
          navButtons.style.display = 'none';
          emailGate.style.display = 'block';
          updateProgress();
        }
      };
      navButtons.appendChild(nextBtn);
    }
  }

  function storeAnswer() {
    const q = questions[current];
    const inputs = document.getElementsByName(q.key);
    let selected = null;
    inputs.forEach(input => {
      if (input.checked) {
        selected = parseInt(input.value, 10);
      }
    });
    if (selected === null) {
      return false;
    }
    answers[q.key] = selected;
    return true;
  }

  function updateProgress() {
    const answeredCount = Object.keys(answers).length;
    const progress = Math.min((answeredCount / questions.length) * 100, 100);
    progressBar.style.width = `${progress}%`;
  }

  // Handle email submission and show results
  const submitEmailBtn = document.getElementById('submitEmail');
  submitEmailBtn.addEventListener('click', () => {
    const email = document.getElementById('emailInput').value.trim();
    if (!email) {
      alert('Please enter your email to view your results.');
      return;
    }
    // Simple scoring: average of numeric responses
    let sum = 0;
    let count = 0;
    Object.keys(answers).forEach(key => {
      sum += answers[key];
      count++;
    });
    const average = sum / count;
    let alignment;
    if (average < 2) {
      alignment = 'Lawful Good';
    } else if (average < 3) {
      alignment = 'Neutral Good';
    } else {
      alignment = 'Chaotic Good';
    }
    emailGate.style.display = 'none';
    resultsContainer.style.display = 'block';
    resultsContainer.innerHTML = `\
      <div class="question-card">\
        <h2>Your Alignment</h2>\
        <p>Thank you for completing the test, <strong>${email}</strong>. Based on your answers, your alignment tends toward <strong>${alignment}</strong>.<br><em>This is a preliminary assessment—stay tuned for a more in‑depth analysis in the future!</em></p>\
      </div>`;
  });

  // Initialise
  updateProgress();
  renderQuestion();
});