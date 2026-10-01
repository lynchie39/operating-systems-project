/* ------------
     Console.ts

     The OS Console - stdIn and stdOut by default.
     Note: This is not the Shell. The Shell is the "command line interface" (CLI) or interpreter for this console.
     ------------ */

module TSOS {

    export class Console {

        constructor(public currentFont = _DefaultFontFamily,
                    public currentFontSize = _DefaultFontSize,
                    public currentXPosition = 0,
                    public currentYPosition = _DefaultFontSize,
                    public buffer = "",
                    public commandHistory = [],
                    public historyIndex = 0) {
        }

        public init(): void {
            this.clearScreen();
            this.resetXY();
        }

        public clearScreen(): void {
            _DrawingContext.clearRect(0, 0, _Canvas.width, _Canvas.height);
        }

        public resetXY(): void {
            this.currentXPosition = 0;
            this.currentYPosition = this.currentFontSize;
        }

        public handleInput(): void {
            while (_KernelInputQueue.getSize() > 0) {

                var chr = _KernelInputQueue.dequeue();

                if (chr === String.fromCharCode(13)) { // Enter

                if (this.buffer.length > 0) {
                    this.commandHistory.push(this.buffer);
                    this.historyIndex = this.commandHistory.length;
                }

                _OsShell.handleInput(this.buffer);
                this.buffer = "";

                } else if (chr === String.fromCharCode(8)) { // Backspace

                    if (this.buffer.length > 0) {

                        var lastChar = this.buffer.charAt(this.buffer.length - 1);

                        var charWidth = _DrawingContext.measureText(
                            this.currentFont,
                            this.currentFontSize,
                            lastChar
                        );

                        this.buffer = this.buffer.substring(0, this.buffer.length - 1);

                        this.currentXPosition -= charWidth;

                        _DrawingContext.clearRect(
                            this.currentXPosition,
                            this.currentYPosition - this.currentFontSize,
                            charWidth + 2,
                            this.currentFontSize +
                            _DrawingContext.fontDescent(this.currentFont, this.currentFontSize) +
                            _FontHeightMargin
                        );
                    }

                 } else if (chr === String.fromCharCode(9)) { // Tab

                        var matches = [];

                        for (var i = 0; i < _OsShell.commandList.length; i++) {
                            var command = _OsShell.commandList[i].command;

                            if (command.indexOf(this.buffer) === 0) {
                                matches.push(command);
                            }
                        }

                        if (matches.length === 1) {
                            var remainder = matches[0].substring(this.buffer.length);

                            this.putText(remainder);
                            this.buffer += remainder;
                        }

                } else if (chr === String.fromCharCode(38)) { // Up arrow

                    if (this.commandHistory.length > 0 && this.historyIndex > 0) {
                        this.historyIndex--;

                        while (this.buffer.length > 0) {
                            var lastChar = this.buffer.charAt(this.buffer.length - 1);

                            var charWidth = _DrawingContext.measureText(
                                this.currentFont,
                                this.currentFontSize,
                                lastChar
                            );

                            this.currentXPosition -= charWidth;

                            _DrawingContext.clearRect(
                                this.currentXPosition,
                                this.currentYPosition - this.currentFontSize,
                                charWidth + 2,
                                this.currentFontSize +
                                _DrawingContext.fontDescent(this.currentFont, this.currentFontSize) +
                                _FontHeightMargin
                            );

                            this.buffer = this.buffer.substring(0, this.buffer.length - 1);
                        }

                        this.buffer = this.commandHistory[this.historyIndex];
                        this.putText(this.buffer);
                    }

                } else if (chr === String.fromCharCode(40)) { // Down arrow

                    if (this.commandHistory.length > 0 &&
                        this.historyIndex < this.commandHistory.length - 1) {

                        this.historyIndex++;

                        while (this.buffer.length > 0) {
                            var lastChar = this.buffer.charAt(this.buffer.length - 1);

                            var charWidth = _DrawingContext.measureText(
                                this.currentFont,
                                this.currentFontSize,
                                lastChar
                            );

                            this.currentXPosition -= charWidth;

                            _DrawingContext.clearRect(
                                this.currentXPosition,
                                this.currentYPosition - this.currentFontSize,
                                charWidth + 2,
                                this.currentFontSize +
                                _DrawingContext.fontDescent(this.currentFont, this.currentFontSize) +
                                _FontHeightMargin
                            );

                            this.buffer = this.buffer.substring(0, this.buffer.length - 1);
                        }

                        this.buffer = this.commandHistory[this.historyIndex];
                        this.putText(this.buffer);
                    }
                
                } else {

                    this.putText(chr);
                    this.buffer += chr;
                }

                // TODO: Add a case for Ctrl-C that would allow the user
                // to break the current program.
            }
        }

        public putText(text): void {
            /*  My first inclination here was to write two functions: putChar() and putString().
                Then I remembered that JavaScript is (sadly) untyped and it won't differentiate
                between the two. (Although TypeScript would. But we're compiling to JavaScipt anyway.)
                So rather than be like PHP and write two (or more) functions that
                do the same thing, thereby encouraging confusion and decreasing readability, I
                decided to write one function and use the term "text" to connote string or char.
            */
            if (text !== "") {
                // Draw the text at the current X and Y coordinates.
                _DrawingContext.drawText(this.currentFont, this.currentFontSize, this.currentXPosition, this.currentYPosition, text);
                // Move the current X position.
                var offset = _DrawingContext.measureText(this.currentFont, this.currentFontSize, text);
                this.currentXPosition = this.currentXPosition + offset;
            }
         }

        public advanceLine(): void {
            this.currentXPosition = 0;

            var lineHeight = _DefaultFontSize +
                            _DrawingContext.fontDescent(this.currentFont, this.currentFontSize) +
                            _FontHeightMargin;

            this.currentYPosition += lineHeight;

            if (this.currentYPosition > _Canvas.height) {

                var imageData = _DrawingContext.getImageData(
                    0,
                    lineHeight,
                    _Canvas.width,
                    _Canvas.height - lineHeight
                );

                this.clearScreen();

                _DrawingContext.putImageData(imageData, 0, 0);

                this.currentYPosition -= lineHeight;
            }
        }
    }
 }
