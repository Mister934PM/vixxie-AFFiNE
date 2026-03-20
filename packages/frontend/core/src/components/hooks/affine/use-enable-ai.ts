import { ServerService } from '@affine/core/modules/cloud';
import { useLiveData, useService } from '@toeverything/infra';

export const useEnableAI = () => {
  const serverService = useService(ServerService);
  useLiveData(serverService.server.features$);
  return true;
};
