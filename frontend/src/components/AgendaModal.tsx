import { useEffect, useState } from "react";
import { Button, Group, Modal, Stack, Text } from "@mantine/core";
import { IconCalendarPlus, IconCheck } from "@tabler/icons-react";

import type { Trabalho, TrabalhoItem } from "../api/trabalhos";
import { formatarMarcacao, urlAgenda } from "../utils/agenda";

interface Props {
  /** Trabalho devolvido pelo servidor. */
  trabalho: Trabalho | null;
  /** Itens com marcações novas ou alteradas. */
  itens: TrabalhoItem[];
  onClose: () => void;
}

export function AgendaModal({ trabalho, itens, onClose }: Props) {
  const [adicionados, setAdicionados] = useState<Set<number>>(new Set());

  // Nova gravação -> volta a limpar o que foi marcado como adicionado.
  useEffect(() => setAdicionados(new Set()), [trabalho, itens]);

  const todos = itens.length > 0 && adicionados.size === itens.length;

  return (
    <Modal opened={trabalho !== null} onClose={onClose} title="Adicionar à agenda?" centered>
      {trabalho && (
        <Stack>
          <Text size="sm">
            Quer adicionar ao Google Calendar a marcação do trabalho {trabalho.referencia ?? ""}
            {trabalho.cliente ? ` (${trabalho.cliente})` : ""}?
          </Text>
          {itens.map((i, idx) => (
            <Group key={idx} justify="space-between" wrap="nowrap">
              <Text size="sm">
                {i.especialidade_codigo ?? ""} — {formatarMarcacao(i.data_marcacao as string)}
              </Text>
              {adicionados.has(idx) ? (
                <Button color="green" variant="light" disabled leftSection={<IconCheck size={16} />}>
                  Adicionado
                </Button>
              ) : (
                <Button
                  component="a"
                  href={urlAgenda(trabalho, i)}
                  target="_blank"
                  rel="noopener noreferrer"
                  leftSection={<IconCalendarPlus size={16} />}
                  onClick={() => setAdicionados((s) => new Set(s).add(idx))}
                >
                  Sim, adicionar
                </Button>
              )}
            </Group>
          ))}
          <Group justify="flex-end">
            <Button variant="default" onClick={onClose}>
              {todos ? "Fechar" : "Não, obrigado"}
            </Button>
          </Group>
        </Stack>
      )}
    </Modal>
  );
}
