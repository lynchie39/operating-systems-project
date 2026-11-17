
/* ------------
     DeviceDriverDisk.ts

     Disk System Device Driver for ClynchOS.
     ------------ */

module TSOS {

    export class DeviceDriverDisk extends DeviceDriver {

        constructor() {
            super(
                null,
                null
            );

            this.driverEntry =
                this.krnDiskDriverEntry;
        }

        public krnDiskDriverEntry(): void {

            if (_Disk != null && _Disk.isAvailable) {
                this.status = "Disk driver loaded";
            } else {
                this.status = "Disk hardware unavailable";
            }
        }

        // Check whether disk operations are available.
        public isReady(): boolean {
            return _Disk != null &&
                   _Disk.isAvailable &&
                   this.status === "Disk driver loaded";
        }

        // Read a physical disk block.
        public readBlock(address: string): string {

            if (!this.isReady()) {
                return null;
            }

            return _Disk.readBlock(address);
        }

        // Write a physical disk block.
        public writeBlock(address: string, data: string): boolean {

            if (!this.isReady()) {
                return false;
            }

            return _Disk.writeBlock(address, data);
        }

        // Clear a physical disk block.
        public clearBlock(address: string): boolean {

            if (!this.isReady()) {
                return false;
            }

            return _Disk.clearBlock(address);
        }

        // Check whether the disk is formatted.
        public isFormatted(): boolean {

            if (!this.isReady()) {
                return false;
            }

            return _Disk.isFormatted();
        }

        // Return all physical block addresses.
        public getAllBlocks(): string[] {

            if (!this.isReady()) {
                return [];
            }

            return _Disk.getAllBlocks();
        }

        // Return directory block addresses.
        public getDirectoryBlocks(): string[] {

            if (!this.isReady()) {
                return [];
            }

            return _Disk.getDirectoryBlocks();
        }

        // Return data block addresses.
        public getDataBlocks(): string[] {

            if (!this.isReady()) {
                return [];
            }

            return _Disk.getDataBlocks();
        }

        // Format the entire simulated disk.
        public format(): boolean {

            if (!this.isReady()) {
                return false;
            }

            return _Disk.format();
        }
    }
}
