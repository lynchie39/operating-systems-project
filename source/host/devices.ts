/* ------------
     Devices.ts

     Routines for the hardware simulation, NOT for our client OS itself.
     These are static because we are never going to instantiate them, because they represent the hardware.
     In this manner, it's A LITTLE BIT like a hypervisor, in that the Document environment inside a browser
     is the "bare metal" (so to speak) for which we write code that hosts our client OS.
     But that analogy only goes so far, and the lines are blurred, because we are using TypeScript/JavaScript
     in both the host and client environments.

     This (and simulation scripts) is the only place that we should see "web" code, like
     DOM manipulation and TypeScript/JavaScript event handling, and so on.  (Index.html is the only place for markup.)

     This code references page numbers in the text book:
     Operating System Concepts 8th edition by Silberschatz, Galvin, and Gagne.  ISBN 978-0-470-12872-5
     ------------ */

module TSOS {

    export class Devices {

        constructor() {
            _hardwareClockID = -1;
        }

        //
        // Hardware/Host Clock Pulse
        //
        public static hostClockPulse(): void {
            // Increment the hardware (host) clock.
            _OSclock++;

            // Call the kernel clock pulse event handler.
            _Kernel.krnOnCPUClockPulse();
        }

        //
        // Keyboard Interrupt, a HARDWARE Interrupt Request.
        //
        public static hostEnableKeyboardInterrupt(): void {
            // Listen for key press events in the Document.
            document.addEventListener(
                "keydown",
                Devices.hostOnKeypress,
                false
            );
        }

        public static hostDisableKeyboardInterrupt(): void {
            document.removeEventListener(
                "keydown",
                Devices.hostOnKeypress,
                false
            );
        }

        public static hostOnKeypress(event): void {
            // Only process keystrokes when the canvas has focus.
            if (event.target.id === "display") {

                event.preventDefault();

                // Pass key code, Shift state, and Ctrl state
                // to the keyboard device driver.
                var params = new Array(
                    event.which,
                    event.shiftKey,
                    event.ctrlKey
                );

                // Enqueue the keyboard interrupt.
                _KernelInterruptQueue.enqueue(
                    new Interrupt(
                        KEYBOARD_IRQ,
                        params
                    )
                );
            }
        }
    }
}