/* ------------
     MemoryManager.ts

     Manages program loading into memory for ClynchOS.
     ------------ */

module TSOS {

    export class MemoryManager {

        public partitionInUse = [
            false,
            false,
            false
        ];

        constructor() {
        }

        public getBase(partition: number): number {

            if (partition === 0) {
                return 0;
            }

            if (partition === 1) {
                return 256;
            }

            if (partition === 2) {
                return 512;
            }

            return -1;
        }

        public getLimit(partition: number): number {

            var base = this.getBase(partition);

            if (base === -1) {
                return -1;
            }

            return base + 255;
        }

        public getFreePartition(): number {

            for (var i = 0; i < 3; i++) {

                if (!this.partitionInUse[i]) {
                    return i;
                }
            }

            return -1;
        }

        public clearPartition(partition: number): void {

            var base = this.getBase(partition);
            var limit = this.getLimit(partition);

            if (base === -1 || limit === -1) {
                return;
            }

            for (var i = base; i <= limit; i++) {
                _MemoryAccessor.write(i, "00");
            }

            this.partitionInUse[partition] = false;
        }

        public clearMemory(): void {

            for (var i = 0; i < 768; i++) {
                _MemoryAccessor.write(i, "00");
            }

            this.partitionInUse = [
                false,
                false,
                false
            ];
        }

        public loadProgram(program: string[]): number {

            if (program == null || program.length > 256) {
                return -1;
            }

            for (var j = 0; j < program.length; j++) {
                if (!/^[0-9A-Fa-f]{2}$/.test(program[j])) {
                    return -1;
                }
            }

            var partition = this.getFreePartition();

            if (partition === -1) {
                return -1;
            }

            var base = this.getBase(partition);

            // Clear only the selected partition.
            this.clearPartition(partition);

            // Mark it as being used.
            this.partitionInUse[partition] = true;

            // Load the program into that partition.
            for (var i = 0; i < program.length; i++) {
                _MemoryAccessor.write(
                    base + i,
                    program[i].toUpperCase()
                );
            }

            return partition;
        }
    }
}
