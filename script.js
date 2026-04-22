// Get DOM elements
const expressionInput = document.getElementById('expression');
const resultInput = document.getElementById('result');

// State variables
let currentExpression = '';    // Stores the mathematical expression
let lastResult = null;          // Stores last computed result
let justCalculated = false;     // Flag to handle display after calculation

// Initialize calculator
function init() {
    currentExpression = '';
    expressionInput.value = '';
    resultInput.value = '0';
    lastResult = null;
    justCalculated = false;
}

// Update the display
function updateDisplay() {
    expressionInput.value = currentExpression || '';
    // If expression is empty, show 0 in result area
    if (!currentExpression) {
        resultInput.value = '0';
    } else {
        // Try to evaluate and show live preview
        try {
            let preview = evaluateExpression(currentExpression);
            if (preview !== undefined && !isNaN(preview) && isFinite(preview)) {
                resultInput.value = preview;
            } else {
                resultInput.value = '?';
            }
        } catch (e) {
            resultInput.value = '?';
        }
    }
}

// Safe evaluation function
function evaluateExpression(expr) {
    if (!expr || expr.trim() === '') return '';
    
    // Replace display operators with JS operators
    let jsExpr = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/%/g, '%');
    
    // Handle percentage: convert patterns like "50%" to "(50/100)"
    jsExpr = jsExpr.replace(/(\d+(?:\.\d+)?)%/g, (match, num) => {
        return `(${parseFloat(num)}/100)`;
    });
    
    try {
        // Use Function for evaluation (safer than eval)
        const calculate = new Function('return (' + jsExpr + ')');
        let result = calculate();
        
        // Handle rounding for floating point precision
        if (typeof result === 'number' && !isNaN(result) && isFinite(result)) {
            // Round to 10 decimal places to avoid floating point issues
            result = parseFloat(result.toFixed(10));
            // Remove trailing .0 if it's an integer
            if (Number.isInteger(result)) {
                return result.toString();
            }
            return result.toString();
        }
        return 'Error';
    } catch (error) {
        return 'Error';
    }
}

// Compute final result
function computeResult() {
    if (!currentExpression) {
        resultInput.value = '0';
        return;
    }
    
    const evalResult = evaluateExpression(currentExpression);
    
    if (evalResult === 'Error' || evalResult === undefined || isNaN(evalResult) || !isFinite(parseFloat(evalResult))) {
        resultInput.value = 'Error';
        currentExpression = '';
        expressionInput.value = '';
        lastResult = null;
        justCalculated = true;
        setTimeout(() => {
            if (resultInput.value === 'Error') {
                resultInput.value = '0';
            }
        }, 1000);
        return;
    }
    
    // Store result
    lastResult = evalResult;
    resultInput.value = evalResult;
    // Replace current expression with result
    currentExpression = evalResult;
    expressionInput.value = currentExpression;
    justCalculated = true;
}

// Handle number input
function addNumber(num) {
    // If just calculated, start fresh expression
    if (justCalculated) {
        currentExpression = '';
        justCalculated = false;
    }
    
    // Prevent multiple leading zeros
    if (currentExpression === '0' && num !== '.') {
        currentExpression = num;
    } else {
        currentExpression += num;
    }
    updateDisplay();
}

// Handle operator input
function addOperator(op) {
    // Display conversion for operators
    let displayOp = op;
    if (op === '*') displayOp = '×';
    if (op === '/') displayOp = '÷';
    
    // If just calculated and we press operator, use last result as base
    if (justCalculated && lastResult !== null) {
        currentExpression = lastResult.toString();
        justCalculated = false;
    }
    
    // If expression is empty, don't add operator unless it's minus (negative numbers)
    if (!currentExpression) {
        if (op === '-') {
            currentExpression = '-';
            updateDisplay();
        }
        return;
    }
    
    // Get last character
    const lastChar = currentExpression.slice(-1);
    const operators = ['+', '-', '*', '/', '%', '×', '÷'];
    
    // Replace last operator if exists
    if (operators.includes(lastChar)) {
        // Replace the last operator with new one
        currentExpression = currentExpression.slice(0, -1) + (op === '*' ? '×' : op === '/' ? '÷' : op);
    } else {
        currentExpression += (op === '*' ? '×' : op === '/' ? '÷' : op);
    }
    
    updateDisplay();
}

// Add decimal point
function addDecimal() {
    if (justCalculated) {
        currentExpression = '0';
        justCalculated = false;
    }
    
    // Find the last number in the expression
    const parts = currentExpression.split(/[+\-×÷%]/);
    const lastNumber = parts[parts.length - 1];
    
    // If last number already has decimal, don't add another
    if (lastNumber.includes('.')) {
        return;
    }
    
    // If current expression empty or ends with operator, add 0.
    if (!currentExpression || /[+\-×÷%]$/.test(currentExpression)) {
        currentExpression += '0.';
    } else {
        currentExpression += '.';
    }
    updateDisplay();
}

// Clear everything
function clearAll() {
    currentExpression = '';
    expressionInput.value = '';
    resultInput.value = '0';
    lastResult = null;
    justCalculated = false;
}

// Delete last character
function deleteLast() {
    if (justCalculated) {
        clearAll();
        return;
    }
    
    if (currentExpression.length > 0) {
        currentExpression = currentExpression.slice(0, -1);
        updateDisplay();
    }
    
    if (currentExpression === '') {
        resultInput.value = '0';
    }
}

// Handle percentage specially (as operator)
function addPercentage() {
    if (justCalculated) {
        currentExpression = '';
        justCalculated = false;
    }
    
    if (!currentExpression) return;
    
    // Add % symbol
    currentExpression += '%';
    updateDisplay();
}

// Event listener setup
function setupEventListeners() {
    // Number buttons
    document.querySelectorAll('[data-num]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const num = btn.getAttribute('data-num');
            if (num === '.') {
                addDecimal();
            } else if (num === '00') {
                if (justCalculated) {
                    currentExpression = '';
                    justCalculated = false;
                }
                if (currentExpression === '0') {
                    currentExpression = '00';
                } else {
                    currentExpression += '00';
                }
                updateDisplay();
            } else {
                addNumber(num);
            }
        });
    });
    
    // Operator buttons
    document.querySelectorAll('[data-op]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const op = btn.getAttribute('data-op');
            if (op === '%') {
                addPercentage();
            } else {
                addOperator(op);
            }
        });
    });
    
    // Clear button
    const clearBtn = document.querySelector('[data-action="clear"]');
    if (clearBtn) {
        clearBtn.addEventListener('click', (e) => {
            e.preventDefault();
            clearAll();
        });
    }
    
    // Delete button
    const deleteBtn = document.querySelector('[data-action="delete"]');
    if (deleteBtn) {
        deleteBtn.addEventListener('click', (e) => {
            e.preventDefault();
            deleteLast();
        });
    }
    
    // Equals button
    const equalsBtn = document.querySelector('[data-action="equals"]');
    if (equalsBtn) {
        equalsBtn.addEventListener('click', (e) => {
            e.preventDefault();
            computeResult();
        });
    }
    
    // Keyboard support
    document.addEventListener('keydown', handleKeyboard);
}

// Keyboard support
function handleKeyboard(e) {
    const key = e.key;
    
    // Numbers 0-9
    if (/^[0-9]$/.test(key)) {
        e.preventDefault();
        addNumber(key);
    }
    // Double zero
    else if (key === '0' && e.shiftKey) {
        e.preventDefault();
        if (justCalculated) {
            currentExpression = '';
            justCalculated = false;
        }
        if (currentExpression === '0') {
            currentExpression = '00';
        } else {
            currentExpression += '00';
        }
        updateDisplay();
    }
    // Decimal point
    else if (key === '.' || key === ',') {
        e.preventDefault();
        addDecimal();
    }
    // Operators
    else if (key === '+') {
        e.preventDefault();
        addOperator('+');
    }
    else if (key === '-') {
        e.preventDefault();
        addOperator('-');
    }
    else if (key === '*') {
        e.preventDefault();
        addOperator('*');
    }
    else if (key === '/') {
        e.preventDefault();
        addOperator('/');
    }
    else if (key === '%') {
        e.preventDefault();
        addPercentage();
    }
    // Enter or = for equals
    else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        computeResult();
    }
    // Escape for clear
    else if (key === 'Escape') {
        e.preventDefault();
        clearAll();
    }
    // Backspace for delete
    else if (key === 'Backspace') {
        e.preventDefault();
        deleteLast();
    }
    // 'c' or 'C' for clear
    else if (key === 'c' || key === 'C') {
        e.preventDefault();
        clearAll();
    }
}

// Initialize calculator
init();
setupEventListeners();

console.log('Calculator ready! Use mouse or keyboard (numbers, + - * / %, Enter, Backspace, Esc)');