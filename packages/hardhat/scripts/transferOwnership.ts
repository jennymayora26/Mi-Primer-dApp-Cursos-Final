
import { ethers } from "hardhat";

async function main() {
    const frontendUserAddress = "0x50c47a0ABD8AE2689Fd50336bdB618c471430802";
    console.log("Attaching to School contract...");

    try {
        const School = await ethers.getContract("School");
        const schoolAddress = await School.getAddress();
        console.log(`School contract found at: ${schoolAddress}`);

        const currentOwner = await (School as any).owner();
        console.log(`Current owner: ${currentOwner}`);

        if (currentOwner.toLowerCase() !== frontendUserAddress.toLowerCase()) {
            console.log(`Transferring ownership to ${frontendUserAddress}...`);
            // Explicit gas limit to avoid estimation errors on local node
            const tx = await (School as any).transferOwnership(frontendUserAddress, { gasLimit: 500000 });
            console.log(`Transaction sent: ${tx.hash}`);
            await tx.wait();
            console.log("Ownership transferred successfully!");
        } else {
            console.log("User is already the owner.");
        }
    } catch (error) {
        console.error("Error accessing contract:", error);
        process.exit(1);
    }
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
