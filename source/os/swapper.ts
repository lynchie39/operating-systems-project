/* ------------
     Swapper.ts

     Moves ClynchOS process images between RAM and disk.
     Part Four, issue #69.
     ------------ */

module TSOS {

    export class Swapper {

        constructor() {
        }

        private swapFilename(pcb: PCB): string {
            return ".swap" + pcb.pid;
        }

        // Store a newly loaded program on disk when all RAM partitions
        // are occupied. No memory partition is required for this operation.
        public storeProgram(pcb: PCB, program: string[]): boolean {

            if (pcb == null || pcb.state === "Terminated" ||
                program == null || program.length > 256 ||
                _krnDiskDriver == null || !_krnDiskDriver.isReady() ||
                !_krnDiskDriver.isFormatted()) {
                return false;
            }

            var contents = "";
            for (var i = 0; i < 256; i++) {
                var byte = i < program.length ? program[i] : "00";
                if (!/^[0-9A-Fa-f]{2}$/.test(byte)) {
                    return false;
                }
                contents += byte.toUpperCase();
            }

            var filename = this.swapFilename(pcb);
            if (_krnDiskDriver.findFile(filename) != null ||
                _krnDiskDriver.createFile(filename) !== "created") {
                return false;
            }

            if (_krnDiskDriver.writeFile(filename, contents) !== "written") {
                _krnDiskDriver.deleteFile(filename);
                return false;
            }

            pcb.location = "Disk";
            pcb.partition = -1;
            pcb.base = 0;
            pcb.limit = 255;
            pcb.swapFile = filename;

            if (_Kernel != null) {
                _Kernel.krnTrace("Stored PID " + pcb.pid + " on disk as " + filename);
            }

            Control.updatePCBDisplay();
            return true;
        }

        // Remove a process's backing swap file when it is killed or cleared.
        public removeSwapFile(pcb: PCB): void {
            if (pcb != null && pcb.swapFile && _krnDiskDriver != null &&
                _krnDiskDriver.isReady() && _krnDiskDriver.isFormatted()) {
                _krnDiskDriver.deleteFile(pcb.swapFile);
                pcb.swapFile = null;
            }
        }

        // Save a non-running process's complete 256-byte memory image
        // before releasing its physical partition.
        public rollOut(pcb: PCB): boolean {

            if (pcb == null || pcb.state === "Terminated" ||
                pcb.location !== "Memory" || pcb.partition < 0 ||
                (_CPU.isExecuting && _CurrentPCB === pcb)) {
                return false;
            }

            if (_krnDiskDriver == null || !_krnDiskDriver.isReady() ||
                !_krnDiskDriver.isFormatted()) {
                return false;
            }

            var contents = "";
            for (var address = pcb.base; address <= pcb.limit; address++) {
                var byte = _Memory.memory[address];
                if (typeof byte !== "string" || !/^[0-9A-Fa-f]{2}$/.test(byte)) {
                    return false;
                }
                contents += byte.toUpperCase();
            }

            if (contents.length !== 512) {
                return false;
            }

            var filename = this.swapFilename(pcb);
            if (_krnDiskDriver.findFile(filename) != null) {
                return false;
            }

            if (_krnDiskDriver.createFile(filename) !== "created") {
                return false;
            }

            if (_krnDiskDriver.writeFile(filename, contents) !== "written") {
                _krnDiskDriver.deleteFile(filename);
                return false;
            }

            // Do not free RAM until the disk image has been written.
            _MemoryManager.clearPartition(pcb.partition);
            pcb.partition = -1;
            pcb.base = 0;
            pcb.limit = 255;
            pcb.location = "Disk";
            pcb.swapFile = filename;

            if (_Kernel != null) {
                _Kernel.krnTrace("Rolled out PID " + pcb.pid + " to " + filename);
            }

            Control.updateMemoryDisplay();
            Control.updatePCBDisplay();
            return true;
        }

        // Restore a disk-resident process into an available memory partition.
        // The caller must free a partition first if all three are occupied.
        public rollIn(pcb: PCB): boolean {

            if (pcb == null || pcb.state === "Terminated" ||
                pcb.location !== "Disk" ||
                _krnDiskDriver == null || !_krnDiskDriver.isReady()) {
                return false;
            }

            var filename = pcb.swapFile || this.swapFilename(pcb);
            var result = _krnDiskDriver.readFile(filename);

            if (result.status !== "success" ||
                !/^[0-9A-Fa-f]{512}$/.test(result.content)) {
                return false;
            }

            var program: string[] = [];
            for (var i = 0; i < result.content.length; i += 2) {
                program.push(result.content.substring(i, i + 2).toUpperCase());
            }

            var partition = _MemoryManager.loadProgram(program);
            if (partition === -1) {
                return false;
            }

            pcb.partition = partition;
            pcb.base = _MemoryManager.getBase(partition);
            pcb.limit = _MemoryManager.getLimit(partition);
            pcb.location = "Memory";
            pcb.swapFile = null;

            // The restored memory image is authoritative. Remove its backing
            // swap file so disk space can be used by another process.
            if (_krnDiskDriver.deleteFile(filename) !== "deleted" && _Kernel != null) {
                _Kernel.krnTrace("Warning: old swap file could not be deleted: " + filename);
            }

            if (_Kernel != null) {
                _Kernel.krnTrace("Rolled in PID " + pcb.pid + " to partition " + partition);
            }

            Control.updateMemoryDisplay();
            Control.updatePCBDisplay();
            return true;
        }
    }
}
