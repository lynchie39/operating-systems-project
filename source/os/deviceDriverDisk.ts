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

        public isReady(): boolean {
            return _Disk != null &&
                   _Disk.isAvailable &&
                   this.status === "Disk driver loaded";
        }

        public readBlock(address: string): string {

            if (!this.isReady()) {
                return null;
            }

            return _Disk.readBlock(address);
        }

        public writeBlock(address: string, data: string): boolean {

            if (!this.isReady()) {
                return false;
            }

            return _Disk.writeBlock(address, data);
        }

        public clearBlock(address: string): boolean {

            if (!this.isReady()) {
                return false;
            }

            return _Disk.clearBlock(address);
        }

        public isFormatted(): boolean {

            if (!this.isReady()) {
                return false;
            }

            return _Disk.isFormatted();
        }

        public getAllBlocks(): string[] {

            if (!this.isReady()) {
                return [];
            }

            return _Disk.getAllBlocks();
        }

        public getDirectoryBlocks(): string[] {

            if (!this.isReady()) {
                return [];
            }

            return _Disk.getDirectoryBlocks();
        }

        public getDataBlocks(): string[] {

            if (!this.isReady()) {
                return [];
            }

            return _Disk.getDataBlocks();
        }

        public format(): boolean {

            if (!this.isReady()) {
                return false;
            }

            return _Disk.format();
        }

        // Directory records use four metadata characters, followed by:
        // 8 hex characters for the creation timestamp (seconds),
        // 4 hex characters for file size, and 48 for the filename.
        // The first four block characters hold allocation and link metadata.
        private encodeFileName(filename: string): string {

            var encoded = "";

            for (var i = 0; i < filename.length; i++) {
                var hex = filename.charCodeAt(i).toString(16).toUpperCase();
                encoded += (hex.length < 2 ? "0" : "") + hex;
            }

            while (encoded.length < 48) {
                encoded += "0";
            }

            return encoded;
        }

        private decodeFileName(block: string): string {

            if (block == null || block.length !== 64 || block.charAt(0) !== "1") {
                return null;
            }

            var filename = "";

            for (var i = 16; i < 64; i += 2) {
                var byte = block.substring(i, i + 2);

                if (byte === "00") {
                    break;
                }

                var value = parseInt(byte, 16);

                if (isNaN(value)) {
                    return null;
                }

                filename += String.fromCharCode(value);
            }

            return filename;
        }

        // Return the directory block address for a filename, if it exists.
        public findFile(filename: string): string {

            if (!this.isReady() || !this.isFormatted()) {
                return null;
            }

            var addresses = this.getDirectoryBlocks();

            for (var i = 0; i < addresses.length; i++) {
                var data = this.readBlock(addresses[i]);

                if (this.decodeFileName(data) === filename) {
                    return addresses[i];
                }
            }

            return null;
        }

        // Create an empty file using one available directory block.
        // Data blocks will be allocated when write is implemented.
        public createFile(filename: string): string {

            if (!this.isReady()) {
                return "driver-unavailable";
            }

            if (!this.isFormatted()) {
                return "unformatted";
            }

            if (!/^[a-zA-Z0-9._-]{1,24}$/.test(filename)) {
                return "invalid-name";
            }

            if (this.findFile(filename) !== null) {
                return "duplicate";
            }

            var addresses = this.getDirectoryBlocks();
            var freeAddress: string = null;

            for (var i = 0; i < addresses.length; i++) {
                var block = this.readBlock(addresses[i]);

                if (block === null || block.length !== 64) {
                    return "disk-error";
                }

                if (block.charAt(0) === "0") {
                    freeAddress = addresses[i];
                    break;
                }
            }

            if (freeAddress === null) {
                return "directory-full";
            }

            var timestamp = Math.floor(Date.now() / 1000).toString(16).toUpperCase();
            timestamp = ("00000000" + timestamp).slice(-8);

            var directoryEntry = "1---" + timestamp + "0000" + this.encodeFileName(filename);

            if (!this.writeBlock(freeAddress, directoryEntry)) {
                return "disk-error";
            }

            return "created";
        }
    }
}
