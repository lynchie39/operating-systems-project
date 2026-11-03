/* ----------------------------------
   DeviceDriverKeyboard.ts

   The Kernel Keyboard Device Driver.
   ---------------------------------- */

module TSOS {

    // Extends DeviceDriver
    export class DeviceDriverKeyboard extends DeviceDriver {

        constructor() {
            // Override the base method pointers.

            // The code below cannot run because "this" can only be
            // accessed after calling super.
            // super(this.krnKbdDriverEntry, this.krnKbdDispatchKeyPress);

            // So instead...
            super();

            this.driverEntry = this.krnKbdDriverEntry;
            this.isr = this.krnKbdDispatchKeyPress;
        }

        public krnKbdDriverEntry() {
            // Initialization routine for this,
            // the kernel-mode Keyboard Device Driver.
            this.status = "loaded";
        }

        public krnKbdDispatchKeyPress(params) {

            // Parse the params.
            var keyCode = params[0];
            var isShifted = params[1];
            var isCtrl = params[2];

            _Kernel.krnTrace(
                "Key code:" +
                keyCode +
                " shifted:" +
                isShifted +
                " ctrl:" +
                isCtrl
            );

            var chr = "";

            // Ctrl-C
            if (isCtrl && keyCode === 67) {

                // Send a special Ctrl-C character to the console.
                _KernelInputQueue.enqueue(
                    String.fromCharCode(3)
                );

                return;
            }

            // Letters
            if ((keyCode >= 65) && (keyCode <= 90)) {

                if (isShifted === true) {

                    // Uppercase A-Z
                    chr = String.fromCharCode(keyCode);

                } else {

                    // Lowercase a-z
                    chr = String.fromCharCode(keyCode + 32);
                }

                // TODO: Check for caps-lock and handle as shifted if so.
                _KernelInputQueue.enqueue(chr);

            } else if (
                ((keyCode >= 48) && (keyCode <= 57)) ||
                (keyCode == 32) ||   // space
                (keyCode == 13) ||   // enter
                (keyCode == 8) ||    // backspace
                (keyCode == 9) ||    // tab
                (keyCode == 38) ||   // up arrow
                (keyCode == 40)      // down arrow
            ) {

                if (
                    (keyCode >= 48) &&
                    (keyCode <= 57) &&
                    isShifted
                ) {

                    // Shifted number-row symbols.
                    var shiftedDigits = [
                        ")",
                        "!",
                        "@",
                        "#",
                        "$",
                        "%",
                        "^",
                        "&",
                        "*",
                        "("
                    ];

                    chr = shiftedDigits[keyCode - 48];

                } else {

                    chr = String.fromCharCode(keyCode);
                }

                _KernelInputQueue.enqueue(chr);

            } else {

                // Punctuation and symbols.
                switch (keyCode) {

                    case 186:
                        chr = isShifted ? ":" : ";";
                        break;

                    case 187:
                        chr = isShifted ? "+" : "=";
                        break;

                    case 188:
                        chr = isShifted ? "<" : ",";
                        break;

                    case 189:
                        chr = isShifted ? "_" : "-";
                        break;

                    case 190:
                        chr = isShifted ? ">" : ".";
                        break;

                    case 191:
                        chr = isShifted ? "?" : "/";
                        break;

                    case 192:
                        chr = isShifted ? "~" : "`";
                        break;

                    case 219:
                        chr = isShifted ? "{" : "[";
                        break;

                    case 220:
                        chr = isShifted ? "|" : "\\";
                        break;

                    case 221:
                        chr = isShifted ? "}" : "]";
                        break;

                    case 222:
                        chr = isShifted ? "\"" : "'";
                        break;
                }

                if (chr !== "") {
                    _KernelInputQueue.enqueue(chr);
                }
            }
        }
    }
}