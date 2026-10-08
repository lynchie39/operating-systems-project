/* ------------
     MemoryAccessor.ts

     Provides controlled access to physical memory.
     ------------ */

module TSOS {

    export class MemoryAccessor {

        constructor() {
        }

        public read(address: number): string {
            return _Memory.memory[address];
        }

        public write(address: number, value: string): void {
            _Memory.memory[address] = value;
        }
    }
}