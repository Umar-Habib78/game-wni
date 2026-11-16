export class InputHandler {
    constructor() {
        this.keys = {
            jumpJustPressed: false,
            crouchHeld: false,
            parryJustPressed: false
        };
        
        this.isKeyboardCrouchActive = false;
        this.prevGamepadJump = false;
        this.prevGamepadParry = false;
        this.gamepadConnected = false;

        window.addEventListener('keydown', (e) => this.onKeyDown(e));
        window.addEventListener('keyup', (e) => this.onKeyUp(e));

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
            this.isKeyboardCrouchActive = true;
            this.keys.crouchHeld = true;
        }
        // Input Parry: Tombol F atau Shift Kiri
        if (['KeyF', 'ShiftLeft'].includes(e.code)) {
            if (!e.repeat) {
                this.keys.parryJustPressed = true;
            }
        }
    }

    onKeyUp(e) {
        if (['ArrowDown', 'KeyS'].includes(e.code)) {
            this.isKeyboardCrouchActive = false;
            this.keys.crouchHeld = false;
        }
    }

    update() {
        const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
        const gp = gamepads[0];

        if (gp) {
            // Lompat: A / Cross (0) atau D-Pad Up (12)
            const gpJump = gp.buttons[0]?.pressed || gp.buttons[12]?.pressed;
            if (gpJump && !this.prevGamepadJump) {
                this.keys.jumpJustPressed = true;
            }
            this.prevGamepadJump = gpJump;

            // Parry: X / Kotak (Button index 2 pada standar Gamepad API)
            const gpParry = gp.buttons[2]?.pressed;
            if (gpParry && !this.prevGamepadParry) {
                this.keys.parryJustPressed = true;
            }
            this.prevGamepadParry = gpParry;

            // Menunduk: B / Circle (1), D-Pad Down (13), atau Analog Kiri Bawah
            const gpCrouch = gp.buttons[1]?.pressed || gp.buttons[13]?.pressed || (gp.axes[1] > 0.5);
            this.keys.crouchHeld = gpCrouch || this.isKeyboardCrouchActive;
        } else {
            this.keys.crouchHeld = this.isKeyboardCrouchActive;
        }
    }

    consumeJump() {
        const jump = this.keys.jumpJustPressed;
        this.keys.jumpJustPressed = false;
        return jump;
    }

    consumeParry() {
        const parry = this.keys.parryJustPressed;
        this.keys.parryJustPressed = false;
        return parry;
    }

    // Method yang dipanggil oleh Player.js baris 55 & 61
    isCrouchDown() {
        return this.keys.crouchHeld;
    }
}