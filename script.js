document.addEventListener('DOMContentLoaded', () => {
    // Inputs & Buttons
    const passwordInput = document.getElementById('password-input');
    const togglePasswordBtn = document.getElementById('toggle-password');
    const copyBtn = document.getElementById('copy-btn');
    const clearBtn = document.getElementById('clear-btn');
    const generateBtn = document.getElementById('generate-btn');
    const themeToggleBtn = document.getElementById('theme-toggle');
    const aboutBtn = document.getElementById('about-btn');
    const aboutModal = document.getElementById('about-modal');
    const closeModal = document.getElementById('close-modal');
    const breachWarning = document.getElementById('breach-warning');
    
    // Core Meter
    const strengthLabel = document.getElementById('strength-label');
    const securityScore = document.getElementById('security-score');
    const progressBar = document.getElementById('progress-bar');
    
    // Visual Dashboard
    const scoreLength = document.getElementById('score-length');
    const barLength = document.getElementById('bar-length');
    const scoreComplexity = document.getElementById('score-complexity');
    const barComplexity = document.getElementById('bar-complexity');
    const scorePattern = document.getElementById('score-pattern');
    const barPattern = document.getElementById('bar-pattern');
    const scoreEntropy = document.getElementById('score-entropy');
    const entropyValueText = document.getElementById('entropy-value');
    const barEntropy = document.getElementById('bar-entropy');

    // Checklist
    const reqLength = document.getElementById('req-length');
    const reqUpper = document.getElementById('req-upper');
    const reqLower = document.getElementById('req-lower');
    const reqNumber = document.getElementById('req-number');
    const reqSpecial = document.getElementById('req-special');
    
    // Metrics & Suggestions
    const crackTimeDisplay = document.getElementById('crack-time');
    const patternWarnings = document.getElementById('pattern-warnings');
    const suggestionsList = document.getElementById('suggestions-list');

    // Generator Controls
    const genLength = document.getElementById('gen-length');
    const genLengthVal = document.getElementById('gen-length-val');
    const genUpper = document.getElementById('gen-upper');
    const genNumber = document.getElementById('gen-number');
    const genSymbol = document.getElementById('gen-symbol');

    // History
    const historyList = document.getElementById('history-list');

    // Constants
    const COMMON_PASSWORDS = ['123456', 'password', '12345678', 'qwerty', '123456789', '12345', '1234', '111111', '1234567', 'dragon', 'admin', 'welcome', 'admin123', 'password123'];
    const SPECIAL_CHARS = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+/;

    // State
    let debounceTimer;
    let recentChecks = JSON.parse(localStorage.getItem('passwordHistory')) || [];
    renderHistory();

    // Event Listeners
    passwordInput.addEventListener('input', () => {
        const password = passwordInput.value;
        analyzePassword(password);
        
        clearTimeout(debounceTimer);
        if (password) {
            debounceTimer = setTimeout(() => {
                addToHistory(password);
            }, 1500); // Save to history after 1.5s of no typing
        }
    });

    genLength.addEventListener('input', () => { genLengthVal.innerText = genLength.value; });

    togglePasswordBtn.addEventListener('click', () => {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        togglePasswordBtn.innerHTML = type === 'password' ? '<i class="fa-solid fa-eye"></i>' : '<i class="fa-solid fa-eye-slash"></i>';
    });

    clearBtn.addEventListener('click', () => {
        passwordInput.value = '';
        analyzePassword('');
        passwordInput.focus();
    });

    copyBtn.addEventListener('click', () => {
        if (!passwordInput.value) return;
        navigator.clipboard.writeText(passwordInput.value).then(() => {
            const originalText = copyBtn.innerHTML;
            copyBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
            setTimeout(() => { copyBtn.innerHTML = originalText; }, 2000);
        });
    });

    generateBtn.addEventListener('click', () => {
        const password = generatePassword();
        passwordInput.value = password;
        passwordInput.setAttribute('type', 'text');
        togglePasswordBtn.innerHTML = '<i class="fa-solid fa-eye-slash"></i>';
        analyzePassword(password);
        addToHistory(password);
    });

    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = document.body.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.body.setAttribute('data-theme', newTheme);
        themeToggleBtn.innerHTML = newTheme === 'light' ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
    });

    // Modal Listeners
    aboutBtn.addEventListener('click', () => {
        aboutModal.classList.add('active');
    });

    closeModal.addEventListener('click', () => {
        aboutModal.classList.remove('active');
    });

    aboutModal.addEventListener('click', (e) => {
        if (e.target === aboutModal) {
            aboutModal.classList.remove('active');
        }
    });

    // Analysis Logic
    function analyzePassword(password) {
        if (!password) { resetUI(); return; }

        // 1. Checklist Evaluation
        const len = password.length;
        const hasLength = len >= 8;
        const hasUpper = /[A-Z]/.test(password);
        const hasLower = /[a-z]/.test(password);
        const hasNumber = /[0-9]/.test(password);
        const hasSpecial = SPECIAL_CHARS.test(password);

        updateChecklist(reqLength, hasLength);
        updateChecklist(reqUpper, hasUpper);
        updateChecklist(reqLower, hasLower);
        updateChecklist(reqNumber, hasNumber);
        updateChecklist(reqSpecial, hasSpecial);

        // 2. Pattern & Breach Detection
        const patterns = detectPatterns(password);
        const isBreached = checkBreach(password);
        if (isBreached) {
            breachWarning.classList.remove('hidden');
            patterns.push("Known breached password used");
        } else {
            breachWarning.classList.add('hidden');
        }
        updatePatterns(patterns);

        // 3. Entropy Calculation
        const { entropy, poolSize } = calculateEntropy(len, hasLower, hasUpper, hasNumber, hasSpecial);
        
        // 4. Sub-Scores Math
        let lengthScore = Math.min(100, (len / 16) * 100);
        
        let complexCount = [hasLower, hasUpper, hasNumber, hasSpecial].filter(Boolean).length;
        let complexityScore = (complexCount / 4) * 100;
        
        let patternSafety = 100 - (patterns.length * 25);
        if (isBreached) patternSafety = 0;
        patternSafety = Math.max(0, patternSafety);

        let entScore = Math.min(100, (entropy / 100) * 100); // 100 bits is target

        // Overall Score Algorithm
        let totalScore = (lengthScore * 0.3) + (complexityScore * 0.3) + (entScore * 0.2) + (patternSafety * 0.2);
        if (isBreached) totalScore = Math.min(totalScore, 10); // Cap at 10 if breached
        if (patterns.length > 0 && !isBreached) totalScore -= 10;
        
        totalScore = Math.max(0, Math.min(100, Math.round(totalScore)));

        // Update Visual Dashboard
        updateSubBar(scoreLength, barLength, lengthScore);
        updateSubBar(scoreComplexity, barComplexity, complexityScore);
        updateSubBar(scorePattern, barPattern, patternSafety);
        updateSubBar(scoreEntropy, barEntropy, entScore);
        entropyValueText.innerText = Math.round(entropy);

        // 5. Crack Time
        const crackTime = estimateCrackTime(poolSize, len);
        crackTimeDisplay.innerText = crackTime;

        // 6. Final UI Update
        updateStrengthUI(totalScore);

        // 7. Suggestions
        generateSuggestions(hasLength, hasUpper, hasLower, hasNumber, hasSpecial, patterns, len);
    }

    function calculateEntropy(len, lower, upper, num, special) {
        let poolSize = 0;
        if (lower) poolSize += 26;
        if (upper) poolSize += 26;
        if (num) poolSize += 10;
        if (special) poolSize += 32;
        if (poolSize === 0) return { entropy: 0, poolSize: 0 };
        const entropy = len * Math.log2(poolSize);
        return { entropy, poolSize };
    }

    function detectPatterns(pwd) {
        const p = [];
        const lower = pwd.toLowerCase();
        
        if (/(.)\1{2,}/.test(pwd)) p.push("Repeated characters (e.g. aaa)");
        
        if (/(012|123|234|345|456|567|678|789|890|abc|bcd|cde|def|efg|fgh|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz)/.test(lower)) {
            p.push("Sequential characters");
        }
        
        if (/(qwerty|asdf|zxcv|1qaz)/.test(lower)) p.push("Keyboard patterns");
        
        if (/[a-zA-Z]+(19\d{2}|20\d{2})$/.test(pwd)) p.push("Ends with a year");
        
        if (/^[a-zA-Z]+$/.test(pwd)) p.push("Contains only letters");
        if (/^[0-9]+$/.test(pwd)) p.push("Contains only numbers");

        return p;
    }

    function checkBreach(pwd) {
        return COMMON_PASSWORDS.some(cp => pwd.toLowerCase() === cp);
    }

    function updateSubBar(textEl, barEl, score) {
        score = Math.round(score);
        textEl.innerText = `${score}/100`;
        barEl.style.width = `${score}%`;
        
        let color = 'var(--color-weak)';
        if (score > 40) color = 'var(--color-medium)';
        if (score > 75) color = 'var(--color-strong)';
        if (score >= 90) color = 'var(--color-very-strong)';
        barEl.style.backgroundColor = color;
    }

    function estimateCrackTime(poolSize, length) {
        if (poolSize === 0 || length === 0) return "Instantly";
        const combinations = Math.pow(poolSize, length);
        // Assuming realistic offline attack: 100 Billion hashes/sec
        const seconds = combinations / 100e9;

        if (seconds < 1) return "Instantly";
        if (seconds < 60) return `${Math.round(seconds)} seconds`;
        if (seconds < 3600) return `${Math.round(seconds/60)} minutes`;
        if (seconds < 86400) return `${Math.round(seconds/3600)} hours`;
        if (seconds < 31536000) return `${Math.round(seconds/86400)} days`;
        if (seconds < 3153600000) return `${Math.round(seconds/31536000)} years`;
        return "Centuries/Millennia";
    }

    function updateStrengthUI(score) {
        securityScore.innerText = `Overall Score: ${score}/100`;
        progressBar.style.width = `${score}%`;

        let label, color, glow;
        if (score < 40) {
            label = 'Weak'; color = 'var(--color-weak)'; glow = 'rgba(255, 51, 51, 0.5)';
            passwordInput.classList.add('shake');
            setTimeout(() => passwordInput.classList.remove('shake'), 400);
        } else if (score < 70) {
            label = 'Medium'; color = 'var(--color-medium)'; glow = 'rgba(255, 153, 0, 0.5)';
        } else if (score < 90) {
            label = 'Strong'; color = 'var(--color-strong)'; glow = 'rgba(0, 230, 115, 0.5)';
        } else {
            label = 'Very Strong'; color = 'var(--color-very-strong)'; glow = 'rgba(0, 204, 102, 0.7)';
        }

        strengthLabel.innerText = label;
        strengthLabel.style.color = color;
        progressBar.style.backgroundColor = color;
        progressBar.style.boxShadow = `0 0 15px ${glow}`;
        passwordInput.style.borderColor = color;
        passwordInput.style.boxShadow = `0 0 15px ${glow}`;
    }

    function generateSuggestions(hasLength, hasUpper, hasLower, hasNumber, hasSpecial, patterns, len) {
        const s = [];
        if (!hasLength) s.push("Increase password length to at least 8 characters.");
        else if (len < 12) s.push("Aim for 12+ characters for better entropy.");
        
        if (!hasUpper) s.push("Add uppercase letters.");
        if (!hasLower) s.push("Add lowercase letters.");
        if (!hasNumber) s.push("Include numbers.");
        if (!hasSpecial) s.push("Include special characters (e.g., !@#$%).");
        
        patterns.forEach(p => {
            if (p.includes("Repeated")) s.push("Avoid repeated characters.");
            if (p.includes("Sequential")) s.push("Avoid sequential strings (123, abc).");
            if (p.includes("Keyboard")) s.push("Avoid keyboard walks (qwerty).");
            if (p.includes("year")) s.push("Avoid ending with a year (e.g., 2024).");
        });

        if (s.length === 0) {
            suggestionsList.innerHTML = '<li><i class="fa-solid fa-check" style="color:var(--color-strong)"></i> Great job! Your password is secure.</li>';
        } else {
            suggestionsList.innerHTML = s.map(sg => `<li>${sg}</li>`).join('');
        }
    }

    function updateChecklist(el, met) {
        if (met) {
            el.classList.add('met');
            el.innerHTML = el.innerHTML.replace('fa-circle-xmark', 'fa-circle-check');
        } else {
            el.classList.remove('met');
            el.innerHTML = el.innerHTML.replace('fa-circle-check', 'fa-circle-xmark');
        }
    }

    function updatePatterns(p) {
        if (p.length === 0) {
            patternWarnings.innerHTML = '<span class="no-warnings"><i class="fa-solid fa-shield-check"></i> No weak patterns detected</span>';
        } else {
            patternWarnings.innerHTML = p.map(pt => `<div class="warning-item"><i class="fa-solid fa-triangle-exclamation"></i> ${pt}</div>`).join('');
        }
    }

    function resetUI() {
        strengthLabel.innerText = 'Waiting for input...'; strengthLabel.style.color = 'var(--text-primary)';
        securityScore.innerText = 'Overall Score: 0/100';
        progressBar.style.width = '0%'; progressBar.style.backgroundColor = 'transparent'; progressBar.style.boxShadow = 'none';
        passwordInput.style.borderColor = 'var(--input-border)'; passwordInput.style.boxShadow = 'none';
        breachWarning.classList.add('hidden');
        
        updateSubBar(scoreLength, barLength, 0);
        updateSubBar(scoreComplexity, barComplexity, 0);
        updateSubBar(scorePattern, barPattern, 100);
        barPattern.style.backgroundColor = 'var(--color-strong)';
        updateSubBar(scoreEntropy, barEntropy, 0);
        entropyValueText.innerText = '0';
        
        crackTimeDisplay.innerText = 'Instantly';
        patternWarnings.innerHTML = '<span class="no-warnings">No patterns detected</span>';
        suggestionsList.innerHTML = '<li>Start typing to get personalized suggestions.</li>';
        
        document.querySelectorAll('.req-item').forEach(el => updateChecklist(el, false));
    }

    // Generator Engine
    function generatePassword() {
        const length = parseInt(genLength.value);
        const useUpper = genUpper.checked;
        const useNum = genNumber.checked;
        const useSym = genSymbol.checked;

        let charset = "abcdefghijklmnopqrstuvwxyz";
        let reqs = ["abcdefghijklmnopqrstuvwxyz"[Math.floor(Math.random() * 26)]];

        if (useUpper) { charset += "ABCDEFGHIJKLMNOPQRSTUVWXYZ"; reqs.push("ABCDEFGHIJKLMNOPQRSTUVWXYZ"[Math.floor(Math.random() * 26)]); }
        if (useNum) { charset += "0123456789"; reqs.push("0123456789"[Math.floor(Math.random() * 10)]); }
        if (useSym) { charset += "!@#$%^&*()_+~`|}{[]:;?><,./-="; reqs.push("!@#$%^&*"[Math.floor(Math.random() * 8)]); }

        let retVal = "";
        for (let i = reqs.length; i < length; ++i) {
            retVal += charset.charAt(Math.floor(Math.random() * charset.length));
        }

        retVal += reqs.join('');
        return retVal.split('').sort(() => 0.5 - Math.random()).join('');
    }

    // History Logic
    function addToHistory(pwd) {
        if (!pwd || pwd.length < 3) return;
        
        // Calculate score for history label
        const len = pwd.length;
        const hasUpper = /[A-Z]/.test(pwd);
        const hasLower = /[a-z]/.test(pwd);
        const hasNumber = /[0-9]/.test(pwd);
        const hasSpecial = SPECIAL_CHARS.test(pwd);
        const { entropy } = calculateEntropy(len, hasLower, hasUpper, hasNumber, hasSpecial);
        const patterns = detectPatterns(pwd);
        const isBreached = checkBreach(pwd);
        
        let lengthScore = Math.min(100, (len / 16) * 100);
        let complexCount = [hasLower, hasUpper, hasNumber, hasSpecial].filter(Boolean).length;
        let complexityScore = (complexCount / 4) * 100;
        let patternSafety = 100 - (patterns.length * 25);
        if (isBreached) patternSafety = 0;
        let entScore = Math.min(100, (entropy / 100) * 100);
        let totalScore = (lengthScore * 0.3) + (complexityScore * 0.3) + (entScore * 0.2) + (patternSafety * 0.2);
        if (isBreached) totalScore = Math.min(totalScore, 10);
        if (patterns.length > 0 && !isBreached) totalScore -= 10;
        totalScore = Math.max(0, Math.min(100, Math.round(totalScore)));

        // Mask password: e.g. "P*****d!"
        let masked = pwd.charAt(0) + '*'.repeat(pwd.length - 2);
        if (pwd.length > 1) masked += pwd.charAt(pwd.length - 1);
        
        const entry = { masked, score: totalScore };
        
        // Check if top is same, prevent spam
        if (recentChecks.length > 0 && recentChecks[0].masked === masked) return;

        recentChecks.unshift(entry);
        if (recentChecks.length > 5) recentChecks.pop();
        
        localStorage.setItem('passwordHistory', JSON.stringify(recentChecks));
        renderHistory();
    }

    function renderHistory() {
        if (recentChecks.length === 0) {
            historyList.innerHTML = '<li class="empty-history">No recent checks</li>';
            return;
        }

        historyList.innerHTML = recentChecks.map(item => {
            let color = 'var(--color-weak)';
            if (item.score > 40) color = 'var(--color-medium)';
            if (item.score > 75) color = 'var(--color-strong)';
            if (item.score >= 90) color = 'var(--color-very-strong)';
            
            return `<li>
                <span>${item.masked}</span>
                <span class="history-score" style="background:${color}; color:#fff;">${item.score}</span>
            </li>`;
        }).join('');
    }
});
