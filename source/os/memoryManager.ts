/* ------------
     MemoryManager.ts

     Manages program loading into memory for ClynchOS.
     ------------ */

module TSOS {

    export class MemoryManager {

        constructor() {
        }

        public clearMemory(): void {
            for (var i = 0; i < 256; i++) {
                _MemoryAccessor.write(i, "00");
            }
        }

        public loadProgram(program: string[]): void {

            // Clear memory before loading the new program.
            this.clearMemory();

            // Load the program starting at address $0000.
            for (var i = 0; i < program.length; i++) {
                _MemoryAccessor.write(i, program[i]);
            }
        }
    }
}