import { ethers } from 'ethers';
import { contractAddress } from './constants';
import CounterABI from './Counter.json'; // 컨트랙트 메서드들을 타입 안전하게 정의
interface CounterContractMethods {
  getCounter(): Promise<bigint>;
  incrementCounter(): Promise<ethers.ContractTransactionResponse>;
  decrementCounter(): Promise<ethers.ContractTransactionResponse>;
  resetCounter(): Promise<ethers.ContractTransactionResponse>;
  owner(): Promise<string>;
}
export class CounterContractService {
  private contract: (ethers.Contract & CounterContractMethods) | null = null;
  private provider: ethers.BrowserProvider | null = null;
  private signer: ethers.JsonRpcSigner | null = null;
  async connect(): Promise<void> {
    if (typeof window === 'undefined') {
      throw new Error('이 함수는 브라우저에서만 실행할 수 있습니다.');
    }
    if (!window.ethereum) {
      throw new Error('MetaMask가 설치되지 않았습니다.');
    }
    
    // 주소 유효성 검사
    if (!ethers.isAddress(contractAddress)) {
      throw new Error(`유효하지 않은 컨트랙트 주소: ${contractAddress}`);
    }
    
    this.provider = new ethers.BrowserProvider(window.ethereum);
    this.signer = await this.provider.getSigner();
    this.contract = new ethers.Contract(
      ethers.getAddress(contractAddress), // 주소 정규화
      CounterABI,
      this.signer
    ) as ethers.Contract & CounterContractMethods;
  }
  async getCounter(): Promise<bigint> {
    if (!this.contract) {
      throw new Error('컨트랙트에 연결되지 않았습니다.');
    }
    try {
      return await this.contract.getCounter();
    } catch (error) {
      console.warn('컨트랙트 호출 실패, 로컬 테스트 모드:', error);
      // 로컬 테스트용 더미 데이터
      return 0n;
    }
  }
  async incrementCounter(): Promise<void> {
    if (!this.contract) {
      throw new Error('컨트랙트에 연결되지 않았습니다.');
    }
    try {
      const tx = await this.contract.incrementCounter();
      await tx.wait();
    } catch (error) {
      console.warn('카운터 증가 실패, 로컬 테스트 모드:', error);
      throw new Error('실제 블록체인 네트워크에 연결이 필요합니다. Sepolia 테스트넷을 사용하세요.');
    }
  }
  async decrementCounter(): Promise<void> {
    if (!this.contract) {
      throw new Error('컨트랙트에 연결되지 않았습니다.');
    }
    try {
      const tx = await this.contract.decrementCounter();
      await tx.wait();
    } catch (error) {
      console.warn('카운터 감소 실패, 로컬 테스트 모드:', error);
      throw new Error('실제 블록체인 네트워크에 연결이 필요합니다. Sepolia 테스트넷을 사용하세요.');
    }
  }
  async resetCounter(): Promise<void> {
    if (!this.contract) {
      throw new Error('컨트랙트에 연결되지 않았습니다.');
    }
    try {
      const tx = await this.contract.resetCounter();
      await tx.wait();
    } catch (error) {
      console.warn('카운터 리셋 실패, 로컬 테스트 모드:', error);
      throw new Error('실제 블록체인 네트워크에 연결이 필요합니다. Sepolia 테스트넷을 사용하세요.');
    }
  }
  async getOwner(): Promise<string> {
    if (!this.contract) {
      throw new Error('컨트랙트에 연결되지 않았습니다.');
    }
    try {
      return await this.contract.owner();
    } catch (error) {
      console.warn('소유자 정보 조회 실패, 로컬 테스트 모드:', error);
      // 로컬 테스트용 더미 데이터
      return '0x0000000000000000000000000000000000000000';
    }
  }
  async getWalletAddress(): Promise<string> {
    if (!this.signer) {
      throw new Error('지갑에 연결되지 않았습니다.');
    }
    return await this.signer.getAddress();
  }
  isConnected(): boolean {
    return this.contract !== null;
  }
} // 전역 인스턴스
export const counterService = new CounterContractService();
