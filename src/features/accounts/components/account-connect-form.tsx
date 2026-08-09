'use client';

import { useTranslations } from 'next-intl';
import { Plug } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field, FieldContent, FieldLabel } from '@/components/ui/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { AccountProviderCatalogItem } from '@/features/accounts/types';

type AccountConnectFormProps = {
  provider: AccountProviderCatalogItem;
  apiKey: string;
  apiSecret: string;
  environment: string;
  connecting: boolean;
  onApiKeyChange: (value: string) => void;
  onApiSecretChange: (value: string) => void;
  onEnvironmentChange: (value: string) => void;
  onSubmit: (event: React.FormEvent) => void;
};

export function AccountConnectForm({
  provider,
  apiKey,
  apiSecret,
  environment,
  connecting,
  onApiKeyChange,
  onApiSecretChange,
  onEnvironmentChange,
  onSubmit,
}: AccountConnectFormProps) {
  const t = useTranslations('Accounts');
  const tCommon = useTranslations('Common');

  function environmentLabel(env: string) {
    if (env === 'paper') return tCommon('paper');
    if (env === 'live') return tCommon('liveEnv');
    return env;
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      {provider.environments.length > 1 && (
        <Field>
          <FieldLabel htmlFor="account-environment">
            {t('environment')}
          </FieldLabel>
          <FieldContent>
            <Select
              value={environment}
              onValueChange={(value) => {
                if (value) onEnvironmentChange(value);
              }}
              items={provider.environments.map((env) => ({
                value: env,
                label: environmentLabel(env),
              }))}
            >
              <SelectTrigger
                id="account-environment"
                className="h-10 w-full min-w-0 rounded-md data-[size=default]:h-10"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="start" alignItemWithTrigger={false}>
                {provider.environments.map((env) => (
                  <SelectItem key={env} value={env}>
                    {environmentLabel(env)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FieldContent>
        </Field>
      )}

      <Field>
        <FieldLabel>{t('apiKey')}</FieldLabel>
        <FieldContent>
          <Input
            value={apiKey}
            onChange={(event) => onApiKeyChange(event.target.value)}
            autoComplete="off"
            minLength={8}
            className="h-10 rounded-md"
            required
          />
        </FieldContent>
      </Field>

      <Field>
        <FieldLabel>{t('apiSecret')}</FieldLabel>
        <FieldContent>
          <Input
            type="password"
            value={apiSecret}
            onChange={(event) => onApiSecretChange(event.target.value)}
            autoComplete="off"
            minLength={8}
            className="h-10 rounded-md"
            required
          />
        </FieldContent>
      </Field>

      <Button type="submit" className="w-full rounded-md" disabled={connecting}>
        <Plug className="size-4" />
        {connecting ? t('connecting') : t('connectProvider')}
      </Button>

      <p className="text-muted-foreground text-xs">{t('permissionHint')}</p>
    </form>
  );
}
