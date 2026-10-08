/* ------------
     MemoryManager.ts

     Manages program loading into memory for ClynchOS.
     ------------ */
var TSOS;
(function (TSOS) {
    var MemoryManager = /** @class */ (function () {
        function MemoryManager() {
        }
        MemoryManager.prototype.clearMemory = function () {
            for (var i = 0; i < 256; i++) {
                _MemoryAccessor.write(i, "00");
            }
        };
        MemoryManager.prototype.loadProgram = function (program) {
            // Clear memory before loading the new program.
            this.clearMemory();
            // Load the program starting at address $0000.
            for (var i = 0; i < program.length; i++) {
                _MemoryAccessor.write(i, program[i]);
            }
        };
        return MemoryManager;
    }());
    TSOS.MemoryManager = MemoryManager;
})(TSOS || (TSOS = {}));
//# sourceMappingURL=memoryManager.js.map