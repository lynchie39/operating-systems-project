/* ------------
     Console.ts

     The OS Console - stdIn and stdOut by default.
     Note: This is not the Shell. The Shell is the "command line interface" (CLI) or interpreter for this console.
     ------------ */
var TSOS;
(function (TSOS) {
    class Console {
        currentFont;
        currentFontSize;
        currentXPosition;
        currentYPosition;
        buffer;
        commandHistory;
        historyIndex;
        constructor(currentFont = _DefaultFontFamily, currentFontSize = _DefaultFontSize, currentXPosition = 0, currentYPosition = _DefaultFontSize, buffer = "", commandHistory = [], historyIndex = 0) {
            this.currentFont = currentFont;
            this.currentFontSize = currentFontSize;
            this.currentXPosition = currentXPosition;
            this.currentYPosition = currentYPosition;
            this.buffer = buffer;
            this.commandHistory = commandHistory;
            this.historyIndex = historyIndex;
        }
        init() {
            this.clearScreen();
            this.resetXY();
        }
        clearScreen() {
            _DrawingContext.clearRect(0, 0, _Canvas.width, _Canvas.height);
        }
        resetXY() {
            this.currentXPosition = 0;
            this.currentYPosition = this.currentFontSize;
        }
        handleInput() {
            while (_KernelInputQueue.getSize() > 0) {
                var chr = _KernelInputQueue.dequeue();
                if (chr === String.fromCharCode(13)) { // Enter
                    if (this.buffer.length > 0) {
                        this.commandHistory.push(this.buffer);
                        this.historyIndex = this.commandHistory.length;
                    }
                    _OsShell.handleInput(this.buffer);
                    this.buffer = "";
                }
                else if (chr === String.fromCharCode(8)) { // Backspace
                    if (this.buffer.length > 0) {
                        var lastChar = this.buffer.charAt(this.buffer.length - 1);
                        var charWidth = _DrawingContext.measureText(this.currentFont, this.currentFontSize, lastChar);
                        this.buffer = this.buffer.substring(0, this.buffer.length - 1);
                        this.currentXPosition -= charWidth;
                        _DrawingContext.clearRect(this.currentXPosition, this.currentYPosition - this.currentFontSize, charWidth + 2, this.currentFontSize +
                            _DrawingContext.fontDescent(this.currentFont, this.currentFontSize) +
                            _FontHeightMargin);
                    }
                }
                else if (chr === String.fromCharCode(9)) { // Tab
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
                }
                else if (chr === String.fromCharCode(38)) { // Up arrow
                    if (this.commandHistory.length > 0 &&
                        this.historyIndex > 0) {
                        this.historyIndex--;
                        while (this.buffer.length > 0) {
                            var lastChar = this.buffer.charAt(this.buffer.length - 1);
                            var charWidth = _DrawingContext.measureText(this.currentFont, this.currentFontSize, lastChar);
                            this.currentXPosition -= charWidth;
                            _DrawingContext.clearRect(this.currentXPosition, this.currentYPosition -
                                this.currentFontSize, charWidth + 2, this.currentFontSize +
                                _DrawingContext.fontDescent(this.currentFont, this.currentFontSize) +
                                _FontHeightMargin);
                            this.buffer =
                                this.buffer.substring(0, this.buffer.length - 1);
                        }
                        this.buffer =
                            this.commandHistory[this.historyIndex];
                        this.putText(this.buffer);
                    }
                }
                else if (chr === String.fromCharCode(40)) { // Down arrow
                    if (this.commandHistory.length > 0 &&
                        this.historyIndex <
                            this.commandHistory.length - 1) {
                        this.historyIndex++;
                        while (this.buffer.length > 0) {
                            var lastChar = this.buffer.charAt(this.buffer.length - 1);
                            var charWidth = _DrawingContext.measureText(this.currentFont, this.currentFontSize, lastChar);
                            this.currentXPosition -= charWidth;
                            _DrawingContext.clearRect(this.currentXPosition, this.currentYPosition -
                                this.currentFontSize, charWidth + 2, this.currentFontSize +
                                _DrawingContext.fontDescent(this.currentFont, this.currentFontSize) +
                                _FontHeightMargin);
                            this.buffer =
                                this.buffer.substring(0, this.buffer.length - 1);
                        }
                        this.buffer =
                            this.commandHistory[this.historyIndex];
                        this.putText(this.buffer);
                    }
                }
                else if (chr === String.fromCharCode(3)) { // Ctrl-C
                    if (_CPU.isExecuting) {
                        _CPU.isExecuting = false;
                        if (_CurrentPCB != null) {
                            _CurrentPCB.state = "Terminated";
                        }
                        _NextStep = false;
                        this.advanceLine();
                        this.putText("Program terminated by Ctrl-C.");
                        TSOS.Control.updateCPUDisplay();
                        TSOS.Control.updatePCBDisplay();
                        this.advanceLine();
                        _OsShell.putPrompt();
                    }
                }
                else {
                    this.putText(chr);
                    this.buffer += chr;
                }
            }
        }
        putText(text) {
            /*
                Draw text one character at a time so the console
                can automatically wrap when it reaches the
                right side of the canvas.
            */
            if (text !== "") {
                for (var i = 0; i < text.length; i++) {
                    var character = text.charAt(i);
                    var characterWidth = _DrawingContext.measureText(this.currentFont, this.currentFontSize, character);
                    // Move to a new line if the next character
                    // would go beyond the right edge.
                    if (this.currentXPosition +
                        characterWidth >
                        _Canvas.width) {
                        this.advanceLine();
                    }
                    // Draw the character.
                    _DrawingContext.drawText(this.currentFont, this.currentFontSize, this.currentXPosition, this.currentYPosition, character);
                    // Move the cursor forward.
                    this.currentXPosition =
                        this.currentXPosition +
                            characterWidth;
                }
            }
        }
        advanceLine() {
            this.currentXPosition = 0;
            var lineHeight = _DefaultFontSize +
                _DrawingContext.fontDescent(this.currentFont, this.currentFontSize) +
                _FontHeightMargin;
            this.currentYPosition += lineHeight;
            if (this.currentYPosition > _Canvas.height) {
                var imageData = _DrawingContext.getImageData(0, lineHeight, _Canvas.width, _Canvas.height - lineHeight);
                this.clearScreen();
                _DrawingContext.putImageData(imageData, 0, 0);
                this.currentYPosition -= lineHeight;
            }
        }
    }
    TSOS.Console = Console;
})(TSOS || (TSOS = {}));
//# sourceMappingURL=console.js.map