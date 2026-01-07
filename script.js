class Calculator {
    constructor() {
        this.display = document.getElementById('display');
        this.currentInput = '0';
        this.previousInput = '';
        this.operator = '';
        this.waitingForOperand = false;
        this.memory = 0;
        this.updateDisplay();
    }

    updateDisplay() {
        // Format number with commas for thousands separator
        const formatted = this.formatNumber(this.currentInput);
        this.display.textContent = formatted;
    }

    formatNumber(num) {
        if (num === '' || num === '0') return '0';
        
        // Handle decimal numbers
        if (num.includes('.')) {
            const parts = num.split('.');
            const integerPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
            return integerPart + '.' + parts[1];
        }
        
        // Format integer part with commas
        return num.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }

    inputNumber(num) {
        if (this.waitingForOperand) {
            this.currentInput = num;
            this.waitingForOperand = false;
        } else {
            if (this.currentInput === '0') {
                this.currentInput = num;
            } else {
                // Remove commas before concatenating
                const cleanInput = this.currentInput.replace(/,/g, '');
                this.currentInput = cleanInput + num;
            }
        }
        this.updateDisplay();
    }

    inputDecimal() {
        if (this.waitingForOperand) {
            this.currentInput = '0.';
            this.waitingForOperand = false;
        } else if (this.currentInput.indexOf('.') === -1) {
            this.currentInput += '.';
        }
        this.updateDisplay();
    }

    inputOperator(nextOperator) {
        const inputValue = parseFloat(this.currentInput.replace(/,/g, ''));

        if (this.previousInput === '') {
            this.previousInput = inputValue;
        } else if (this.operator) {
            const currentValue = this.previousInput || 0;
            const newValue = this.performCalculation(currentValue, inputValue, this.operator);

            this.currentInput = String(newValue);
            this.previousInput = newValue;
            this.updateDisplay();
        }

        this.waitingForOperand = true;
        this.operator = nextOperator;
    }

    performCalculation(firstOperand, secondOperand, operator) {
        switch (operator) {
            case '+':
                return firstOperand + secondOperand;
            case '-':
                return firstOperand - secondOperand;
            case '×':
                return firstOperand * secondOperand;
            case '÷':
                return secondOperand !== 0 ? firstOperand / secondOperand : 0;
            default:
                return secondOperand;
        }
    }

    calculate() {
        const inputValue = parseFloat(this.currentInput.replace(/,/g, ''));

        if (this.previousInput !== '' && this.operator) {
            const newValue = this.performCalculation(this.previousInput, inputValue, this.operator);
            this.currentInput = String(newValue);
            this.previousInput = '';
            this.operator = '';
            this.waitingForOperand = true;
            this.updateDisplay();
        }
    }

    clearAll() {
        this.currentInput = '0';
        this.previousInput = '';
        this.operator = '';
        this.waitingForOperand = false;
        this.updateDisplay();
    }

    backspace() {
        if (this.currentInput.length > 1) {
            // Remove commas, delete last character, then update
            let cleanInput = this.currentInput.replace(/,/g, '');
            cleanInput = cleanInput.slice(0, -1);
            this.currentInput = cleanInput || '0';
        } else {
            this.currentInput = '0';
        }
        this.updateDisplay();
    }

    plusMinus() {
        if (this.currentInput !== '0') {
            if (this.currentInput.charAt(0) === '-') {
                this.currentInput = this.currentInput.slice(1);
            } else {
                this.currentInput = '-' + this.currentInput;
            }
            this.updateDisplay();
        }
    }

    percentage() {
        const value = parseFloat(this.currentInput.replace(/,/g, ''));
        this.currentInput = String(value / 100);
        this.updateDisplay();
    }

    // Memory functions
    clearMemory() {
        this.memory = 0;
    }

    recallMemory() {
        this.currentInput = String(this.memory);
        this.waitingForOperand = true;
        this.updateDisplay();
    }

    addMemory() {
        const value = parseFloat(this.currentInput.replace(/,/g, ''));
        this.memory += value;
    }

    subtractMemory() {
        const value = parseFloat(this.currentInput.replace(/,/g, ''));
        this.memory -= value;
    }
}

// Initialize calculator
const calc = new Calculator();

// Global functions for button clicks
function inputNumber(num) {
    calc.inputNumber(num);
}

function inputDecimal() {
    calc.inputDecimal();
}

function inputOperator(op) {
    calc.inputOperator(op);
}

function calculate() {
    calc.calculate();
}

function clearAll() {
    calc.clearAll();
}

function backspace() {
    calc.backspace();
}

function plusMinus() {
    calc.plusMinus();
}

function percentage() {
    calc.percentage();
}

function clearMemory() {
    calc.clearMemory();
}

function recallMemory() {
    calc.recallMemory();
}

function addMemory() {
    calc.addMemory();
}

function subtractMemory() {
    calc.subtractMemory();
}

// Keyboard support
document.addEventListener('keydown', function(event) {
    const key = event.key;
    
    if (key >= '0' && key <= '9') {
        inputNumber(key);
    } else if (key === '.') {
        inputDecimal();
    } else if (key === '+') {
        inputOperator('+');
    } else if (key === '-') {
        inputOperator('-');
    } else if (key === '*') {
        inputOperator('×');
    } else if (key === '/') {
        event.preventDefault();
        inputOperator('÷');
    } else if (key === 'Enter' || key === '=') {
        event.preventDefault();
        calculate();
    } else if (key === 'Escape' || key === 'c' || key === 'C') {
        clearAll();
    } else if (key === 'Backspace') {
        backspace();
    } else if (key === '%') {
        percentage();
    }
});