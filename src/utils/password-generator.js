// Módulo de generación de contraseñas
// Este módulo genera contraseñas seguras basadas en la configuración del usuario

class PasswordGenerator {
    constructor() {
        this.config = {
            passwordLength: 12,
            useUppercase: true,
            useLowercase: true,
            useNumbers: true,
            useSpecialChars: true,
            specialChars: '!@#$%^&*()_+-=[]{}|;:,.<>?'
        };
        this.loadConfig();
    }

    // Cargar configuración desde el almacenamiento
    async loadConfig() {
        try {
            const savedConfig = await window.electronAPI.loadConfig();
            if (savedConfig) {
                this.config = { ...this.config, ...savedConfig };
            }
        } catch (error) {
            console.error('Error al cargar configuración:', error);
        }
    }

    // Guardar configuración en el almacenamiento
    async saveConfig(config) {
        try {
            this.config = { ...this.config, ...config };
            await window.electronAPI.saveConfig(this.config);
            return true;
        } catch (error) {
            console.error('Error al guardar configuración:', error);
            return false;
        }
    }

    // Obtener configuración actual
    getConfig() {
        return { ...this.config };
    }

    // Generar contraseña basada en la configuración
    generate(customConfig = null) {
        const config = customConfig || this.config;

        // Validar que al menos una opción esté seleccionada
        if (!config.useUppercase && !config.useLowercase &&
            !config.useNumbers && !config.useSpecialChars) {
            throw new Error('Debe seleccionar al menos un tipo de caracteres');
        }

        // Construir el conjunto de caracteres disponibles
        let charset = '';
        let requiredChars = [];

        if (config.useLowercase) {
            const lowercase = 'abcdefghijklmnopqrstuvwxyz';
            charset += lowercase;
            requiredChars.push(lowercase[Math.floor(Math.random() * lowercase.length)]);
        }

        if (config.useUppercase) {
            const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
            charset += uppercase;
            requiredChars.push(uppercase[Math.floor(Math.random() * uppercase.length)]);
        }

        if (config.useNumbers) {
            const numbers = '0123456789';
            charset += numbers;
            requiredChars.push(numbers[Math.floor(Math.random() * numbers.length)]);
        }

        if (config.useSpecialChars) {
            const special = config.specialChars || '!@#$%^&*()_+-=[]{}|;:,.<>?';
            charset += special;
            requiredChars.push(special[Math.floor(Math.random() * special.length)]);
        }

        // Generar la contraseña
        let password = '';
        const length = config.passwordLength || 12;

        // Agregar caracteres requeridos primero para asegurar que la contraseña
        // contenga al menos uno de cada tipo seleccionado
        for (const char of requiredChars) {
            password += char;
        }

        // Completar el resto de la contraseña con caracteres aleatorios
        for (let i = password.length; i < length; i++) {
            const randomIndex = Math.floor(Math.random() * charset.length);
            password += charset[randomIndex];
        }

        // Mezclar la contraseña para que los caracteres requeridos no estén siempre al inicio
        password = this.shuffleString(password);

        return password;
    }

    // Mezclar una cadena de forma aleatoria
    shuffleString(str) {
        const arr = str.split('');
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr.join('');
    }

    // Evaluar la fortaleza de una contraseña
    evaluateStrength(password) {
        let strength = 0;
        const checks = {
            length: password.length >= 12,
            uppercase: /[A-Z]/.test(password),
            lowercase: /[a-z]/.test(password),
            numbers: /[0-9]/.test(password),
            special: /[^A-Za-z0-9]/.test(password)
        };

        // Calcular puntuación
        if (checks.length) strength += 20;
        if (password.length >= 16) strength += 10;
        if (checks.uppercase) strength += 20;
        if (checks.lowercase) strength += 20;
        if (checks.numbers) strength += 15;
        if (checks.special) strength += 15;

        // Clasificar la fortaleza
        let level = 'Débil';
        if (strength >= 80) level = 'Muy Fuerte';
        else if (strength >= 60) level = 'Fuerte';
        else if (strength >= 40) level = 'Moderada';

        return {
            score: strength,
            level: level,
            checks: checks
        };
    }

    // Generar múltiples contraseñas
    generateMultiple(count = 5, customConfig = null) {
        const passwords = [];
        for (let i = 0; i < count; i++) {
            passwords.push(this.generate(customConfig));
        }
        return passwords;
    }
}

// Instancia global del generador
const passwordGenerator = new PasswordGenerator();

// Funciones auxiliares para el HTML
function generatePassword() {
    try {
        const password = passwordGenerator.generate();
        const passwordInput = document.getElementById('usuario-password');
        if (passwordInput) {
            passwordInput.value = password;
        }
        return password;
    } catch (error) {
        showToast('Error al generar contraseña: ' + error.message, 'error');
        return null;
    }
}

function generatePreviewPassword() {
    try {
        const password = passwordGenerator.generate();
        const preview = document.getElementById('preview-password');
        if (preview) {
            preview.textContent = password;
        }
    } catch (error) {
        showToast('Error al generar contraseña de ejemplo: ' + error.message, 'error');
    }
}

function updateLengthValue(value) {
    const lengthDisplay = document.getElementById('length-value');
    if (lengthDisplay) {
        lengthDisplay.textContent = value;
    }
}

async function saveConfiguration() {
    try {
        const config = {
            passwordLength: parseInt(document.getElementById('config-length').value),
            useUppercase: document.getElementById('config-uppercase').checked,
            useLowercase: document.getElementById('config-lowercase').checked,
            useNumbers: document.getElementById('config-numbers').checked,
            useSpecialChars: document.getElementById('config-special').checked,
            specialChars: document.getElementById('config-special-chars').value
        };

        // Validar que al menos una opción esté seleccionada
        if (!config.useUppercase && !config.useLowercase &&
            !config.useNumbers && !config.useSpecialChars) {
            showToast('Debe seleccionar al menos un tipo de caracteres', 'warning');
            return;
        }

        const success = await passwordGenerator.saveConfig(config);
        if (success) {
            showToast('Configuración guardada correctamente', 'success');
        } else {
            showToast('Error al guardar la configuración', 'error');
        }
    } catch (error) {
        showToast('Error: ' + error.message, 'error');
    }
}

async function resetConfig() {
    // Valores por defecto
    document.getElementById('config-length').value = 12;
    document.getElementById('length-value').textContent = '12';
    document.getElementById('config-uppercase').checked = true;
    document.getElementById('config-lowercase').checked = true;
    document.getElementById('config-numbers').checked = true;
    document.getElementById('config-special').checked = true;
    document.getElementById('config-special-chars').value = '!@#$%^&*()_+-=[]{}|;:,.<>?';

    await saveConfiguration();
}

async function loadConfigurationUI() {
    try {
        const config = await window.electronAPI.loadConfig();
        if (config) {
            document.getElementById('config-length').value = config.passwordLength || 12;
            document.getElementById('length-value').textContent = config.passwordLength || 12;
            document.getElementById('config-uppercase').checked = config.useUppercase !== false;
            document.getElementById('config-lowercase').checked = config.useLowercase !== false;
            document.getElementById('config-numbers').checked = config.useNumbers !== false;
            document.getElementById('config-special').checked = config.useSpecialChars !== false;
            document.getElementById('config-special-chars').value = config.specialChars || '!@#$%^&*()_+-=[]{}|;:,.<>?';
        }
    } catch (error) {
        console.error('Error al cargar configuración en UI:', error);
    }
}

function copyToClipboard(elementId) {
    const element = document.getElementById(elementId);
    if (element && element.value) {
        navigator.clipboard.writeText(element.value).then(() => {
            showToast('Contraseña copiada al portapapeles', 'success');
        }).catch(err => {
            showToast('Error al copiar al portapapeles', 'error');
        });
    }
}
