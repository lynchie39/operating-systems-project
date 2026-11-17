
/* ------------
     Disk.ts

     Simulates physical disk hardware for ClynchOS.
     ------------ */

module TSOS {

    export class Disk {

        private storagePrefix: string = "ClynchOS.disk.";

        public tracks: number = 4;
        public sectors: number = 8;
        public blocks: number = 8;
        public blockSize: number = 64;
        public metadataSize: number = 4;

        public isAvailable: boolean = false;

        constructor() {
        }

        public init(): void {

            try {
                var testKey = this.storagePrefix + "test";

                sessionStorage.setItem(testKey, "test");
                sessionStorage.removeItem(testKey);

                this.isAvailable = true;

            } catch (error) {
                this.isAvailable = false;
                console.error("Disk initialization failed:", error);
            }
        }

        // Convert track, sector, and block to a TSB address.
        public getTSB(track: number, sector: number, block: number): string {

            if (
                track < 0 || track >= this.tracks ||
                sector < 0 || sector >= this.sectors ||
                block < 0 || block >= this.blocks ||
                !Number.isInteger(track) ||
                !Number.isInteger(sector) ||
                !Number.isInteger(block)
            ) {
                return null;
            }

            return track + ":" + sector + ":" + block;
        }

        // Check whether a TSB address is valid.
        public isValidTSB(address: string): boolean {

            if (!address) {
                return false;
            }

            var parts = address.split(":");

            if (parts.length !== 3) {
                return false;
            }

            for (var i = 0; i < parts.length; i++) {
                if (!/^\d+$/.test(parts[i])) {
                    return false;
                }
            }

            return this.getTSB(
                Number(parts[0]),
                Number(parts[1]),
                Number(parts[2])
            ) === address;
        }

        // Get every physical disk block address.
        public getAllBlocks(): string[] {

            var addresses: string[] = [];

            for (var t = 0; t < this.tracks; t++) {
                for (var s = 0; s < this.sectors; s++) {
                    for (var b = 0; b < this.blocks; b++) {
                        addresses.push(this.getTSB(t, s, b));
                    }
                }
            }

            return addresses;
        }

        // Track 0 holds the directory and disk metadata.
        public getDirectoryBlocks(): string[] {

            var addresses: string[] = [];

            for (var s = 0; s < this.sectors; s++) {
                for (var b = 0; b < this.blocks; b++) {
                    var address = this.getTSB(0, s, b);

                    if (address !== "0:0:0") {
                        addresses.push(address);
                    }
                }
            }

            return addresses;
        }

        // Tracks 1 through 3 hold file and swap data.
        public getDataBlocks(): string[] {

            var addresses: string[] = [];

            for (var t = 1; t < this.tracks; t++) {
                for (var s = 0; s < this.sectors; s++) {
                    for (var b = 0; b < this.blocks; b++) {
                        addresses.push(this.getTSB(t, s, b));
                    }
                }
            }

            return addresses;
        }

        public getDataSize(): number {
            return this.blockSize - this.metadataSize;
        }

        // Read a raw disk block.
        public readBlock(address: string): string {

            if (!this.isAvailable || !this.isValidTSB(address)) {
                return null;
            }

            try {
                return sessionStorage.getItem(
                    this.storagePrefix + address
                );
            } catch (error) {
                return null;
            }
        }

        // Write data to a raw disk block.
        public writeBlock(address: string, data: string): boolean {

            if (!this.isAvailable || !this.isValidTSB(address)) {
                return false;
            }

            if (typeof data !== "string") {
                return false;
            }

            try {
                sessionStorage.setItem(
                    this.storagePrefix + address,
                    data
                );

                return true;

            } catch (error) {
                return false;
            }
        }

        // Remove a raw disk block.
        public clearBlock(address: string): boolean {

            if (!this.isAvailable || !this.isValidTSB(address)) {
                return false;
            }

            try {
                sessionStorage.removeItem(
                    this.storagePrefix + address
                );

                return true;

            } catch (error) {
                return false;
            }
        }

        // Create an unused 64-character block.
        public createEmptyBlock(): string {

            var data = "";

            for (var i = 0; i < this.getDataSize(); i++) {
                data += "0";
            }

            return "0---" + data;
        }

        // Initialize every physical block on the disk.
        public format(): boolean {

            if (!this.isAvailable) {
                return false;
            }

            try {
                sessionStorage.removeItem(
                    this.storagePrefix + "formatted"
                );

                var addresses = this.getAllBlocks();
                var emptyBlock = this.createEmptyBlock();

                for (var i = 0; i < addresses.length; i++) {

                    if (!this.writeBlock(addresses[i], emptyBlock)) {
                        return false;
                    }
                }

                // Reserve the master block.
                if (!this.writeBlock(
                    "0:0:0",
                    "1---" + emptyBlock.substring(4)
                )) {
                    return false;
                }

                sessionStorage.setItem(
                    this.storagePrefix + "formatted",
                    "true"
                );

                return true;

            } catch (error) {
                console.error("Disk formatting failed:", error);
                return false;
            }
        }

        // Check whether the file system has been formatted.
        public isFormatted(): boolean {

            if (!this.isAvailable) {
                return false;
            }

            try {
                return sessionStorage.getItem(
                    this.storagePrefix + "formatted"
                ) === "true";
            } catch (error) {
                return false;
            }
        }
    }
}
