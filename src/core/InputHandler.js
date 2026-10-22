export class InputHandler {
    constructor() {
        this.keys = {
            jumpJustPressed: false,
            crouchHeld: false
        };
        
        this.prevGamepadJump = false;
        this.gamepadConnected = false;

        // Listener Keyboard
        window.addEventListener('keydown', (e) => this.onKeyDown(e));
        window.addEventListener('keyup', (e) => this.onKeyUp(e));

        // Listener Controller / Gamepad
        window.addEventListener('gamepadconnected', (e) => {
            console.log(`Controller terhubung: ${e.gamepad.id}`);
            this.gamepadConnected = true;
        });
        window.addEventListener('gamepaddisconnected', () => {
            console.log('Controller terputus');
            this.gamepadConnected = false;
        });
    }

    onKeyDown(e) {
        if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) {
            if (!e.repeat) {
                this.keys.jumpJustPressed = true;
            }
        }
        if (['ArrowDown', 'KeyS'].includes(e.code)) {
            this.keys.crouchHeld = true;
        }
    }

    onKeyUp(e) {
        if (['ArrowDown', 'KeyS'].includes(e.code)) {
            this.keys.crouchHeld = false;
        }
    }

    update() {
        // Polling status Gamepad setiap frame
        const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
        const gp = gamepads[0]; // Ambil controller pertama yang aktif

        if (gp) {
            // Tombol Lompat: A / Cross (0) atau D-Pad Up (12)
            const gpJump = gp.buttons[0]?.pressed || gp.buttons[12]?.pressed;
            if (gpJump && !this.prevGamepadJump) {
                this.keys.jumpJustPressed = true;
            }
            this.prevGamepadJump = gpJump;

            // Tombol Menunduk: B / Circle (1), D-Pad Down (13), atau Analog Kiri arah bawah
            const gpCrouch = gp.buttons[1]?.pressed || gp.buttons[13]?.pressed || (gp.axes[1] > 0.5);
            this.keys.crouchHeld = gpCrouch || this.isKeyboardCrouchActive;
        }
    }

    consumeJump() {
        const jump = this.keys.jumpJustPressed;
        this.keys.jumpJustPressed = false;
        return jump;
    }
}