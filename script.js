/* ============================================
   이진수 변환기 - 애플리케이션 로직
   ============================================ */

(function () {
  'use strict';

  // --- DOM 참조 ---
  const inputText = document.getElementById('input-text');
  const clearInput = document.getElementById('clear-input');
  const swapBtn = document.getElementById('swap-btn');
  const inputHint = document.getElementById('input-hint');

  const bitsGrid = document.getElementById('bits-grid');
  const bitsPowers = document.getElementById('bits-powers');
  const bitsInfo = document.getElementById('bits-info');

  const outputBinValue = document.getElementById('output-bin-value');
  const outputDecValue = document.getElementById('output-dec-value');
  const outputOctValue = document.getElementById('output-oct-value');
  const outputHexValue = document.getElementById('output-hex-value');

  const baseToggle = document.getElementById('base-toggle');
  const baseIndicator = document.getElementById('base-indicator');

  const powersToggle = document.getElementById('powers-toggle');
  const powersContent = document.getElementById('powers-content');
  const powersTable = document.getElementById('powers-table');

  const asciiToggle = document.getElementById('ascii-toggle');
  const asciiContent = document.getElementById('ascii-content');
  const asciiTable = document.getElementById('ascii-table');

  const bitwiseToggle = document.getElementById('bitwise-toggle');
  const bitwiseContent = document.getElementById('bitwise-content');
  const bitwiseA = document.getElementById('bitwise-a');
  const bitwiseB = document.getElementById('bitwise-b');
  const bitwiseResults = document.getElementById('bitwise-results');

  const historyClear = document.getElementById('history-clear');
  const historyList = document.getElementById('history-list');
  const historyEmpty = document.getElementById('history-empty');

  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toast-msg');
  const bgCanvas = document.getElementById('bg-canvas');

  const converterTabs = document.getElementById('converter-tabs');
  const tabIndicator = document.getElementById('tab-indicator');
  const tabNumber = document.getElementById('tab-number');
  const tabText = document.getElementById('tab-text');
  const panelNumber = document.getElementById('panel-number');
  const panelText = document.getElementById('panel-text');

  const textInput = document.getElementById('text-input');
  const clearTextInput = document.getElementById('clear-text-input');
  const textInputLabel = document.getElementById('text-input-label');
  const textInputHint = document.getElementById('text-input-hint');
  const textOutputLabel = document.getElementById('text-output-label');
  const textOutput = document.getElementById('text-output');
  const copyTextOutput = document.getElementById('copy-text-output');
  const encodingCharCount = document.getElementById('encoding-char-count');
  const encodingByteCount = document.getElementById('encoding-byte-count');
  const encodingModeLabel = document.getElementById('encoding-mode-label');
  const encodingTableInfo = document.getElementById('encoding-table-info');
  const encodingTableBody = document.getElementById('encoding-table-body');

  // --- 상태 ---
  let activeTab = 'number';
  let currentBase = 10;
  let currentValue = null; // BigInt 또는 null
  let textEncoding = 'utf8';
  let textDirection = 'text-to-binary';
  let textOutputValue = '';
  let powersOpen = false;
  let asciiOpen = false;
  let bitwiseOpen = false;
  let history = [];

  const BASE_NAMES = {
    2: '이진수',
    8: '팔진수',
    10: '십진수',
    16: '십육진수'
  };

  const BASE_HINTS = {
    2: '0과 1만 입력 (예: 1101)',
    8: '0-7 입력 (예: 377)',
    10: '10진수 입력 (예: 255)',
    16: '0-9, A-F 입력 (예: FF)'
  };

  const BASE_BTNS = {
    2: document.getElementById('btn-base2'),
    10: document.getElementById('btn-base10'),
    8: document.getElementById('btn-base8'),
    16: document.getElementById('btn-base16')
  };

  const TAB_BTNS = {
    number: tabNumber,
    text: tabText
  };

  const ENCODING_BTNS = {
    utf8: document.getElementById('btn-encoding-utf8'),
    ascii: document.getElementById('btn-encoding-ascii')
  };

  const DIRECTION_BTNS = {
    'text-to-binary': document.getElementById('btn-text-to-binary'),
    'binary-to-text': document.getElementById('btn-binary-to-text')
  };

  // --- 진법 변환 ---
  function parseInput(text, base) {
    text = text.trim().toUpperCase();
    if (!text) return null;

    // 접두사 제거
    if (base === 16 && text.startsWith('0X')) text = text.slice(2);
    if (base === 2 && text.startsWith('0B')) text = text.slice(2);
    if (base === 8 && text.startsWith('0O')) text = text.slice(2);

    if (!text) return null;

    // 유효성 검사
    const validChars = {
      2: /^[01]+$/,
      8: /^[0-7]+$/,
      10: /^[0-9]+$/,
      16: /^[0-9A-F]+$/
    };

    if (!validChars[base].test(text)) return null;

    try {
      return BigInt(base === 10 ? text : `0${'xbo'[{16:0,2:1,8:2}[base]]}${text}`);
    } catch {
      return null;
    }
  }

  function toBinary(value) {
    if (value === null) return '';
    return value.toString(2);
  }

  function toDecimal(value) {
    if (value === null) return '';
    return value.toString(10);
  }

  function toOctal(value) {
    if (value === null) return '';
    return value.toString(8);
  }

  function toHex(value) {
    if (value === null) return '';
    return value.toString(16).toUpperCase();
  }

  function formatBinary(bin) {
    if (!bin) return '';
    // 4자리씩 그룹
    const padded = bin.padStart(Math.ceil(bin.length / 4) * 4, '0');
    return padded.match(/.{1,4}/g).join(' ');
  }

  // --- 문자 인코딩 변환 ---
  function setActiveTab(tab) {
    activeTab = tab;
    Object.entries(TAB_BTNS).forEach(([name, btn]) => {
      const active = name === tab;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    panelNumber.classList.toggle('active', tab === 'number');
    panelText.classList.toggle('active', tab === 'text');
    panelNumber.hidden = tab !== 'number';
    panelText.hidden = tab !== 'text';
    tabIndicator.style.transform = tab === 'text' ? 'translateX(calc(100% + 4px))' : 'translateX(0)';

    if (tab === 'text') updateTextEncoding();
  }

  function setTextEncoding(encoding) {
    textEncoding = encoding;
    Object.entries(ENCODING_BTNS).forEach(([name, btn]) => {
      btn.classList.toggle('active', name === encoding);
    });
    updateTextEncoding();
  }

  function setTextDirection(direction) {
    if (direction !== textDirection && textOutputValue) {
      textInput.value = textOutputValue;
    }
    textDirection = direction;
    Object.entries(DIRECTION_BTNS).forEach(([name, btn]) => {
      btn.classList.toggle('active', name === direction);
    });
    updateTextEncoding();
  }

  function byteToBinary(byte) {
    return byte.toString(2).padStart(8, '0');
  }

  function byteToHex(byte) {
    return byte.toString(16).toUpperCase().padStart(2, '0');
  }

  function getTextRows(text) {
    const rows = [];
    const chars = Array.from(text);
    const encoder = new TextEncoder();

    chars.forEach(char => {
      const codePoint = char.codePointAt(0);
      if (textEncoding === 'ascii') {
        rows.push({
          char,
          valid: codePoint <= 127,
          bytes: codePoint <= 127 ? [codePoint] : []
        });
        return;
      }

      rows.push({
        char,
        valid: true,
        bytes: Array.from(encoder.encode(char))
      });
    });

    return rows;
  }

  function getDisplayChar(char) {
    if (char === ' ') return 'Space';
    if (char === '\n') return '\\n';
    if (char === '\t') return '\\t';
    return char;
  }

  function parseBinaryBytes(text) {
    const compact = text.replace(/\s+/g, '');
    if (!compact) return { bytes: [], error: '' };
    if (!/^[01]+$/.test(compact)) {
      return { bytes: [], error: '0과 1만 입력하세요' };
    }
    if (compact.length % 8 !== 0) {
      return { bytes: [], error: '8비트 단위로 입력하세요' };
    }

    const bytes = compact.match(/.{8}/g).map(bits => parseInt(bits, 2));
    return { bytes, error: '' };
  }

  function decodeBinaryBytes(bytes) {
    if (textEncoding === 'ascii') {
      const invalid = bytes.find(byte => byte > 127);
      if (invalid !== undefined) {
        return { text: '', error: `ASCII 범위를 벗어난 바이트가 있습니다: ${invalid}` };
      }
      return { text: bytes.map(byte => String.fromCharCode(byte)).join(''), error: '' };
    }

    try {
      const decoder = new TextDecoder('utf-8', { fatal: true });
      return { text: decoder.decode(new Uint8Array(bytes)), error: '' };
    } catch {
      return { text: '', error: '올바른 UTF-8 바이트열이 아닙니다' };
    }
  }

  function renderEncodingTable(rows) {
    encodingTableBody.innerHTML = '';

    if (rows.length === 0) {
      const tr = document.createElement('tr');
      tr.className = 'encoding-empty-row';
      const td = document.createElement('td');
      td.colSpan = 4;
      td.textContent = '변환할 값을 입력하세요.';
      tr.appendChild(td);
      encodingTableBody.appendChild(tr);
      return;
    }

    rows.forEach(row => {
      const tr = document.createElement('tr');
      const charTd = document.createElement('td');
      const decTd = document.createElement('td');
      const hexTd = document.createElement('td');
      const binTd = document.createElement('td');

      charTd.textContent = getDisplayChar(row.char);
      if (!row.valid) {
        decTd.textContent = 'ASCII 불가';
        hexTd.textContent = '-';
        binTd.textContent = '-';
      } else {
        decTd.textContent = row.bytes.join(' ');
        hexTd.textContent = row.bytes.map(byteToHex).join(' ');
        binTd.textContent = row.bytes.map(byteToBinary).join(' ');
      }

      binTd.className = 'encoding-binary-cell';
      tr.append(charTd, decTd, hexTd, binTd);
      encodingTableBody.appendChild(tr);
    });
  }

  function updateTextEncoding() {
    const input = textInput.value;
    const modeName = textEncoding === 'utf8' ? 'UTF-8' : 'ASCII';
    encodingModeLabel.textContent = modeName;

    if (textDirection === 'text-to-binary') {
      textInputLabel.textContent = '문자 입력 (Text Input)';
      textOutputLabel.textContent = '이진수 출력 (Binary Output)';
      textInput.placeholder = textEncoding === 'utf8' ? '예: HELLO 또는 가나다' : '예: HELLO';
      textInputHint.textContent = textEncoding === 'utf8'
        ? '문자를 입력하면 UTF-8 바이트 단위 이진수로 변환됩니다'
        : 'ASCII는 0~127 범위 문자만 1바이트로 변환됩니다';

      const rows = getTextRows(input);
      const invalid = rows.some(row => !row.valid);
      const bytes = rows.flatMap(row => row.bytes);
      textOutputValue = invalid ? '' : bytes.map(byteToBinary).join(' ');
      textOutput.textContent = invalid ? 'ASCII로 표현할 수 없는 문자가 포함되어 있습니다. UTF-8 모드를 사용하세요.' : textOutputValue;
      textInput.closest('.io-card').classList.toggle('input-error', invalid);
      textInputHint.classList.toggle('error-hint', invalid);
      encodingCharCount.textContent = String(Array.from(input).length);
      encodingByteCount.textContent = String(bytes.length);
      encodingTableInfo.textContent = `${bytes.length} byte`;
      renderEncodingTable(rows);
      return;
    }

    textInputLabel.textContent = '이진수 입력 (Binary Input)';
    textOutputLabel.textContent = '문자 출력 (Text Output)';
    textInput.placeholder = '예: 01001000 01000101 01001100 01001100 01001111';
    textInputHint.textContent = `${modeName} 바이트를 8비트 단위로 입력하세요`;

    const parsed = parseBinaryBytes(input);
    if (parsed.error) {
      textOutputValue = '';
      textOutput.textContent = parsed.error;
      textInput.closest('.io-card').classList.add('input-error');
      textInputHint.classList.add('error-hint');
      encodingCharCount.textContent = '0';
      encodingByteCount.textContent = '0';
      encodingTableInfo.textContent = '0 byte';
      renderEncodingTable([]);
      return;
    }

    const decoded = decodeBinaryBytes(parsed.bytes);
    if (decoded.error) {
      textOutputValue = '';
      textOutput.textContent = decoded.error;
      textInput.closest('.io-card').classList.add('input-error');
      textInputHint.classList.add('error-hint');
      encodingCharCount.textContent = '0';
      encodingByteCount.textContent = String(parsed.bytes.length);
      encodingTableInfo.textContent = `${parsed.bytes.length} byte`;
      renderEncodingTable(parsed.bytes.map(byte => ({
        char: '-',
        valid: true,
        bytes: [byte]
      })));
      return;
    }

    textOutputValue = decoded.text;
    textOutput.textContent = decoded.text;
    textInput.closest('.io-card').classList.remove('input-error');
    textInputHint.classList.remove('error-hint');
    encodingCharCount.textContent = String(Array.from(decoded.text).length);
    encodingByteCount.textContent = String(parsed.bytes.length);
    encodingTableInfo.textContent = `${parsed.bytes.length} byte`;
    renderEncodingTable(getTextRows(decoded.text));
  }

  // --- 출력 업데이트 ---
  function updateOutput() {
    const text = inputText.value;
    currentValue = parseInput(text, currentBase);

    const inputCard = inputText.closest('.io-card');

    if (text.trim() && currentValue === null) {
      // 잘못된 입력
      inputCard.classList.add('input-error');
      inputHint.classList.add('error-hint');
      inputHint.textContent = `유효하지 않은 ${BASE_NAMES[currentBase]} 입력입니다`;

      outputBinValue.textContent = '';
      outputDecValue.textContent = '';
      outputOctValue.textContent = '';
      outputHexValue.textContent = '';
      renderBits(null);
      return;
    }

    inputCard.classList.remove('input-error');
    inputHint.classList.remove('error-hint');
    inputHint.textContent = BASE_HINTS[currentBase];

    if (currentValue !== null) {
      outputBinValue.textContent = formatBinary(toBinary(currentValue));
      outputDecValue.textContent = toDecimal(currentValue).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      outputOctValue.textContent = toOctal(currentValue);
      outputHexValue.textContent = toHex(currentValue);
    } else {
      outputBinValue.textContent = '';
      outputDecValue.textContent = '';
      outputOctValue.textContent = '';
      outputHexValue.textContent = '';
    }

    renderBits(currentValue);
    updateOutputHighlight();
    updateBitwise();
  }

  function updateOutputHighlight() {
    document.querySelectorAll('.output-card').forEach(card => {
      const base = parseInt(card.dataset.base);
      card.classList.toggle('current-base', base === currentBase);
    });
  }

  // --- 비트 시각화 ---
  function renderBits(value) {
    bitsGrid.innerHTML = '';
    bitsPowers.innerHTML = '';

    let binaryStr;
    if (value === null || value === 0n) {
      binaryStr = '00000000';
    } else {
      binaryStr = value.toString(2);
    }

    // 최소 8비트, 그 이상은 8의 배수로 패딩
    const bitCount = Math.max(8, Math.ceil(binaryStr.length / 8) * 8);
    binaryStr = binaryStr.padStart(bitCount, '0');

    // 너무 많으면 32비트까지만 표시
    if (bitCount > 32) {
      binaryStr = binaryStr.slice(-32);
    }

    const displayBits = binaryStr.length;
    bitsInfo.textContent = `${displayBits}-bit`;

    for (let i = 0; i < displayBits; i++) {
      // 4비트마다 구분자
      if (i > 0 && i % 4 === 0) {
        const sep = document.createElement('div');
        sep.className = 'bit-cell separator';
        bitsGrid.appendChild(sep);

        const sepPower = document.createElement('div');
        sepPower.className = 'bit-power separator';
        bitsPowers.appendChild(sepPower);
      }

      const cell = document.createElement('div');
      cell.className = 'bit-cell' + (binaryStr[i] === '1' ? ' active' : '');
      cell.textContent = binaryStr[i];
      cell.dataset.index = i;

      // 비트 클릭 → 토글
      cell.addEventListener('click', () => {
        if (value === null) value = 0n;
        const bitPos = BigInt(displayBits - 1 - i);
        const mask = 1n << bitPos;
        if (binaryStr[i] === '1') {
          currentValue = value & ~mask;
        } else {
          currentValue = value | mask;
        }
        // 입력 필드 업데이트
        if (currentBase === 2) {
          inputText.value = currentValue.toString(2);
        } else if (currentBase === 10) {
          inputText.value = currentValue.toString(10);
        } else if (currentBase === 8) {
          inputText.value = currentValue.toString(8);
        } else if (currentBase === 16) {
          inputText.value = currentValue.toString(16).toUpperCase();
        }
        updateOutput();
      });

      bitsGrid.appendChild(cell);

      // 2의 거듭제곱 라벨
      const power = document.createElement('div');
      power.className = 'bit-power';
      power.textContent = `2${superscript(displayBits - 1 - i)}`;
      bitsPowers.appendChild(power);
    }
  }

  function superscript(n) {
    const superDigits = '⁰¹²³⁴⁵⁶⁷⁸⁹';
    return String(n).split('').map(d => superDigits[parseInt(d)]).join('');
  }

  // --- 진법 선택 ---
  function setBase(base) {
    // 현재 값 보존
    const prevValue = currentValue;

    currentBase = base;

    // 버튼 상태 업데이트
    Object.entries(BASE_BTNS).forEach(([b, btn]) => {
      btn.classList.toggle('active', parseInt(b) === base);
    });

    // 인디케이터 이동
    const baseOrder = [2, 10, 8, 16];
    const index = baseOrder.indexOf(base);
    baseIndicator.style.transform = `translateX(calc(${index * 100}% + ${index * 4}px))`;

    // 입력 필드를 새 진법으로 변환
    if (prevValue !== null) {
      if (base === 2) inputText.value = prevValue.toString(2);
      else if (base === 10) inputText.value = prevValue.toString(10);
      else if (base === 8) inputText.value = prevValue.toString(8);
      else if (base === 16) inputText.value = prevValue.toString(16).toUpperCase();
    }

    inputHint.textContent = BASE_HINTS[base];
    updateOutput();
  }

  // 진법 버튼 이벤트
  Object.entries(BASE_BTNS).forEach(([base, btn]) => {
    btn.addEventListener('click', () => setBase(parseInt(base)));
  });

  Object.entries(TAB_BTNS).forEach(([tab, btn]) => {
    btn.addEventListener('click', () => setActiveTab(tab));
  });

  Object.entries(ENCODING_BTNS).forEach(([encoding, btn]) => {
    btn.addEventListener('click', () => setTextEncoding(encoding));
  });

  Object.entries(DIRECTION_BTNS).forEach(([direction, btn]) => {
    btn.addEventListener('click', () => setTextDirection(direction));
  });

  // --- 텍스트 입력 ---
  inputText.addEventListener('input', () => {
    updateOutput();
    scheduleHistorySave();
  });

  textInput.addEventListener('input', updateTextEncoding);

  // --- 지우기 ---
  clearInput.addEventListener('click', () => {
    inputText.value = '';
    updateOutput();
    inputText.focus();
  });

  clearTextInput.addEventListener('click', () => {
    textInput.value = '';
    updateTextEncoding();
    textInput.focus();
  });

  // --- 스왑: 진법 순환 전환 ---
  swapBtn.addEventListener('click', () => {
    if (currentValue === null) return;
    // 순환: 2 → 10 → 8 → 16 → 2
    const cycle = [2, 10, 8, 16];
    const idx = cycle.indexOf(currentBase);
    const nextBase = cycle[(idx + 1) % cycle.length];
    setBase(nextBase);
    showToast(`${BASE_NAMES[nextBase]}(${nextBase}진법)으로 전환!`);
  });

  // --- 복사 ---
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (btn.id === 'copy-text-output') return;
      const target = btn.dataset.target;
      let text = '';
      if (target === 'bin') text = outputBinValue.textContent.replace(/\s/g, '');
      else if (target === 'dec') text = outputDecValue.textContent.replace(/,/g, '');
      else if (target === 'oct') text = outputOctValue.textContent;
      else if (target === 'hex') text = outputHexValue.textContent;

      if (!text) return;

      try {
        await navigator.clipboard.writeText(text);
        showToast('복사되었습니다!');
        const label = btn.querySelector('span');
        const original = label.textContent;
        label.textContent = '완료!';
        setTimeout(() => { label.textContent = original; }, 1200);
      } catch {
        showToast('복사에 실패했습니다');
      }
    });
  });

  copyTextOutput.addEventListener('click', async () => {
    if (!textOutputValue) return;

    try {
      await navigator.clipboard.writeText(textOutputValue);
      showToast('복사되었습니다!');
      const label = copyTextOutput.querySelector('span');
      const original = label.textContent;
      label.textContent = '완료!';
      setTimeout(() => { label.textContent = original; }, 1200);
    } catch {
      showToast('복사에 실패했습니다');
    }
  });

  // --- 토스트 알림 ---
  function showToast(msg) {
    toastMsg.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 2000);
  }

  // --- 2의 거듭제곱 표 ---
  function renderPowersTable() {
    powersTable.innerHTML = '';
    for (let i = 0; i <= 15; i++) {
      const val = Math.pow(2, i);
      const item = document.createElement('div');
      item.className = 'power-item';
      item.innerHTML = `
        <span class="power-exponent">2${superscript(i)}</span>
        <span class="power-value">${val.toLocaleString()}</span>
        <span class="power-binary">${val.toString(2)}</span>
      `;
      item.addEventListener('click', () => {
        setBase(10);
        inputText.value = val.toString();
        updateOutput();
        showToast(`2${superscript(i)} = ${val}`);
      });
      item.style.cursor = 'pointer';
      powersTable.appendChild(item);
    }
  }

  powersToggle.addEventListener('click', () => {
    powersOpen = !powersOpen;
    powersToggle.classList.toggle('open', powersOpen);
    powersContent.classList.toggle('open', powersOpen);
    if (powersOpen && powersTable.children.length === 0) {
      renderPowersTable();
    }
  });

  // --- ASCII 표 ---
  function renderAsciiTable() {
    asciiTable.innerHTML = '';
    // 출력 가능한 문자만 (33~126)
    for (let i = 33; i <= 126; i++) {
      const item = document.createElement('div');
      item.className = 'ascii-item';
      item.innerHTML = `
        <span class="ascii-char">${String.fromCharCode(i)}</span>
        <span class="ascii-dec">${i}</span>
        <span class="ascii-bin">${i.toString(2).padStart(7, '0')}</span>
      `;
      item.addEventListener('click', () => {
        setBase(10);
        inputText.value = i.toString();
        updateOutput();
        showToast(`'${String.fromCharCode(i)}' = ${i}`);
      });
      asciiTable.appendChild(item);
    }
  }

  asciiToggle.addEventListener('click', () => {
    asciiOpen = !asciiOpen;
    asciiToggle.classList.toggle('open', asciiOpen);
    asciiContent.classList.toggle('open', asciiOpen);
    if (asciiOpen && asciiTable.children.length === 0) {
      renderAsciiTable();
    }
  });

  // --- 비트 연산 ---
  function updateBitwise() {
    if (!bitwiseOpen) return;

    const a = parseInt(bitwiseA.value);
    const b = parseInt(bitwiseB.value);

    if (isNaN(a) || isNaN(b)) {
      bitwiseResults.innerHTML = '<div style="text-align:center;color:var(--text-tertiary);padding:16px;font-size:0.85rem;">두 숫자를 모두 입력하세요.</div>';
      return;
    }

    const bitLen = Math.max(8, Math.max(a, b).toString(2).length);
    const pad = (n) => (n >>> 0).toString(2).padStart(bitLen, '0');
    const formatBin = (n) => {
      const s = pad(n);
      return s.match(/.{1,4}/g).join(' ');
    };

    const operations = [
      { name: 'A', result: a, label: '값 A' },
      { name: 'B', result: b, label: '값 B' },
      { name: 'AND', result: a & b, label: 'A & B' },
      { name: 'OR', result: a | b, label: 'A | B' },
      { name: 'XOR', result: a ^ b, label: 'A ^ B' },
      { name: 'NOT A', result: ~a & ((1 << bitLen) - 1), label: '~A' },
      { name: 'A << 1', result: a << 1, label: '좌측 시프트' },
      { name: 'A >> 1', result: a >> 1, label: '우측 시프트' },
    ];

    let html = '';
    operations.forEach(op => {
      html += `
        <div class="bitwise-row">
          <span class="bitwise-op">${op.name}</span>
          <span class="bitwise-binary">${formatBin(op.result)}</span>
          <span class="bitwise-decimal">= ${op.result}</span>
        </div>
      `;
    });
    bitwiseResults.innerHTML = html;
  }

  bitwiseToggle.addEventListener('click', () => {
    bitwiseOpen = !bitwiseOpen;
    bitwiseToggle.classList.toggle('open', bitwiseOpen);
    bitwiseContent.classList.toggle('open', bitwiseOpen);
    if (bitwiseOpen) updateBitwise();
  });

  bitwiseA.addEventListener('input', updateBitwise);
  bitwiseB.addEventListener('input', updateBitwise);

  // --- 변환 히스토리 ---
  const HISTORY_KEY = 'binary-converter-history';
  const MAX_HISTORY = 20;

  function loadHistory() {
    try {
      const stored = localStorage.getItem(HISTORY_KEY);
      history = stored ? JSON.parse(stored) : [];
    } catch {
      history = [];
    }
    renderHistory();
  }

  function saveHistory() {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch { /* ignore */ }
  }

  function addToHistory(input, base, value) {
    if (!input.trim()) return;
    const dec = value.toString(10);
    const bin = value.toString(2);

    // 중복 방지
    if (history.length > 0) {
      const last = history[0];
      if (last.input === input && last.base === base) return;
    }

    history.unshift({
      input: input.substring(0, 40),
      base,
      dec: dec.substring(0, 30),
      bin: bin.length > 20 ? bin.substring(0, 17) + '...' : bin,
      time: Date.now()
    });

    if (history.length > MAX_HISTORY) {
      history = history.slice(0, MAX_HISTORY);
    }

    saveHistory();
    renderHistory();
  }

  function renderHistory() {
    if (history.length === 0) {
      historyEmpty.style.display = '';
      historyList.querySelectorAll('.history-item').forEach(el => el.remove());
      return;
    }

    historyEmpty.style.display = 'none';
    historyList.querySelectorAll('.history-item').forEach(el => el.remove());

    history.forEach((entry, idx) => {
      const item = document.createElement('div');
      item.className = 'history-item';

      const timeStr = formatTime(entry.time);

      item.innerHTML = `
        <div class="history-meta">
          <div class="history-texts">
            ${escapeHtml(entry.input)}<span class="arrow">→</span>${escapeHtml(entry.bin)}
          </div>
          <div class="history-info">
            <span class="history-badge">${entry.base}진법</span>
            <span class="history-time">${timeStr}</span>
          </div>
        </div>
        <button class="history-delete" data-idx="${idx}" aria-label="삭제">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      `;

      item.querySelector('.history-meta').addEventListener('click', () => {
        setBase(entry.base);
        inputText.value = entry.input;
        updateOutput();
        showToast('히스토리에서 불러왔습니다!');
      });

      item.querySelector('.history-delete').addEventListener('click', (e) => {
        e.stopPropagation();
        history.splice(idx, 1);
        saveHistory();
        renderHistory();
      });

      historyList.appendChild(item);
    });
  }

  function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMin = Math.floor(diffMs / 60000);

    if (diffMin < 1) return '방금 전';
    if (diffMin < 60) return `${diffMin}분 전`;
    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return `${diffHour}시간 전`;
    return `${date.getMonth() + 1}/${date.getDate()} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  }

  historyClear.addEventListener('click', () => {
    if (history.length === 0) return;
    history = [];
    saveHistory();
    renderHistory();
    showToast('히스토리가 삭제되었습니다');
  });

  let historyTimer = null;
  function scheduleHistorySave() {
    clearTimeout(historyTimer);
    historyTimer = setTimeout(() => {
      if (currentValue !== null) {
        addToHistory(inputText.value.trim(), currentBase, currentValue);
      }
    }, 1500);
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // --- 배경 파티클 (라이트 테마) ---
  function initParticles() {
    const ctx = bgCanvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    let w, h;
    const particles = [];
    const PARTICLE_COUNT = 35;

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      bgCanvas.width = w * dpr;
      bgCanvas.height = h * dpr;
      bgCanvas.style.width = w + 'px';
      bgCanvas.style.height = h + 'px';
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    }

    function createParticle() {
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        r: Math.random() * 2.5 + 1,
        alpha: Math.random() * 0.12 + 0.03,
        color: Math.random() > 0.5 ? '99, 102, 241' : '59, 130, 246',
      };
    }

    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(createParticle());
    }

    function animate() {
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
        ctx.fill();
      }

      // 연결선
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 140) {
            const alpha = (1 - dist / 140) * 0.04;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(99, 102, 241, ${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(animate);
    }

    animate();
  }

  // --- 키보드 단축키 ---
  document.addEventListener('keydown', (e) => {
    // 입력란에 포커스 되어있으면 단축키 무시
    if (document.activeElement === inputText || 
        document.activeElement === textInput ||
        document.activeElement === bitwiseA || 
        document.activeElement === bitwiseB) return;

    if (e.key === 'Tab' && e.ctrlKey) {
      e.preventDefault();
      setActiveTab(activeTab === 'number' ? 'text' : 'number');
      return;
    }
    
    if (activeTab !== 'number') return;
    if (e.key === '2') { e.preventDefault(); setBase(2); }
    if (e.key === '8') { e.preventDefault(); setBase(8); }
    if (e.key === '0' || e.key === 'd') { e.preventDefault(); setBase(10); }
    if (e.key === 'x' || e.key === 'h') { e.preventDefault(); setBase(16); }
  });

  // --- 초기화 ---
  function init() {
    setBase(10);
    setActiveTab('number');
    renderBits(null);
    updateOutput();
    updateTextEncoding();
    initParticles();
    loadHistory();
  }

  init();
})();
