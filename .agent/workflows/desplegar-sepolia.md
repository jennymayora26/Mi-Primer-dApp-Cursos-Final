---
description: Cómo desplegar la dApp en la red Sepolia
---

# Guía de Despliegue en Sepolia

Sigue estos pasos para poner tu dApp en línea en la red de pruebas Sepolia.

## 1. Preparación de Fondos
Asegúrate de que la wallet correspondiente a la `DEPLOYER_PRIVATE_KEY` en tu archivo `packages/hardhat/.env` tenga suficiente **Sepolia ETH**.
- Puedes obtener ETH gratis en faucets como [Alchemy Sepolia Faucet](https://sepoliafaucet.com/) o [Infura Faucet](https://www.infura.io/faucet/sepolia).
- Para revisar tu saldo desde la terminal, ejecuta:
  ```bash
  yarn account
  ```

## 2. Despliegue del Contrato
Ejecuta el comando de despliegue especificando la red Sepolia:
```bash
yarn deploy --network sepolia
```
> [!NOTE]
> Este comando compilará los contratos, los subirá a la red y generará automáticamente los archivos necesarios (ABIs) para que el frontend los reconozca.

## 3. Configuración del Frontend
Para que tu página web se conecte a Sepolia en lugar de a la red local, debes modificar el archivo `packages/nextjs/scaffold.config.ts`.

Cambia la línea 16:
```typescript
targetNetworks: [chains.hardhat],
```
por:
```typescript
targetNetworks: [chains.sepolia],
```

## 4. Iniciar la dApp
Una vez desplegado el contrato y configurado el frontend, inicia tu aplicación:
```bash
yarn start
```
Ahora, al conectar tu wallet (como MetaMask), la dApp te pedirá cambiar a la red Sepolia y podrás interactuar con tu contrato real en la blockchain.

---

## Comandos Útiles
- **Verificar contrato en Etherscan**: (Si ya configuramos tu llave de Etherscan en el paso anterior)
  ```bash
  yarn verify --network sepolia
  ```
- **Limpiar despliegues previos**:
  ```bash
  yarn clean
  ```
