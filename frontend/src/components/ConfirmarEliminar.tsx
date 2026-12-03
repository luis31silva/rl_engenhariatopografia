import type { ReactNode } from "react";
import { Button, Group, Modal, Stack, Text } from "@mantine/core";

export function ConfirmarEliminar({
  opened,
  titulo,
  descricao,
  onConfirm,
  onCancel,
  loading = false,
}: {
  opened: boolean;
  titulo: string;
  descricao: ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}) {
  return (
    <Modal opened={opened} onClose={onCancel} title={titulo} centered>
      <Stack>
        <Text>{descricao}</Text>
        <Group justify="flex-end">
          <Button variant="default" onClick={onCancel}>
            Cancelar
          </Button>
          <Button color="red" loading={loading} onClick={onConfirm}>
            Eliminar
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
