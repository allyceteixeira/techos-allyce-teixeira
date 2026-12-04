
class OrdemServico {

    static STATUS_VALIDOS = [
        'ABERTA',
        'EM_ANDAMENTO',
        'CONCLUIDA',
        'CANCELADA'
    ];

    constructor(dados = {}) {

        this.id = dados.id || null;

        // PROTOCOLO
        this.protocolo = dados.protocolo ||
            `OS-${Date.now()}`;

        // CLIENTE
        this.clienteId = Number(
            dados.clienteId ?? dados.cliente_id
        );

        // EQUIPAMENTO
        this.equipamentoId = Number(
            dados.equipamentoId ?? dados.equipamento_id
        );

        // TÉCNICO
        this.tecnicoId =
            dados.tecnicoId ?? dados.tecnico_id ?? null;

        if (this.tecnicoId === '') {
            this.tecnicoId = null;
        }

        // RELATO DO DEFEITO
        this.relatoDefeito =
            dados.relatoDefeito ??
            dados.relato_defeito ??
            '';

        // LAUDO TÉCNICO
        this.laudoTecnico =
            dados.laudoTecnico ??
            dados.laudo_tecnico ??
            '';

        // STATUS
        this.status = dados.status || 'ABERTA';

        // VALOR DO SERVIÇO
        this.valorServico =
            dados.valorServico !== undefined
                ? Number(dados.valorServico)
                : dados.valor_servico !== undefined
                    ? Number(dados.valor_servico)
                    : 0;
    }

    // ======================================
    // VALIDAR ORDEM DE SERVIÇO
    // ======================================

    validar() {

        const erros = [];

        if (!this.protocolo ||
            this.protocolo.trim() === '') {
            erros.push('O protocolo é obrigatório.');
        }

        if (!Number.isInteger(this.clienteId) ||
            this.clienteId <= 0) {
            erros.push('Selecione um cliente válido.');
        }

        if (!Number.isInteger(this.equipamentoId) ||
            this.equipamentoId <= 0) {
            erros.push('Selecione um equipamento válido.');
        }

        if (this.tecnicoId !== null &&
            (!Number.isInteger(Number(this.tecnicoId)) ||
             Number(this.tecnicoId) <= 0)) {
            erros.push('Selecione um técnico válido.');
        }

        if (typeof this.relatoDefeito !== 'string' ||
            !this.relatoDefeito.trim()) {
            erros.push('Informe o defeito do equipamento.');
        }

        if (!OrdemServico.STATUS_VALIDOS.includes(this.status)) {
            erros.push('O status da ordem de serviço é inválido.');
        }

        if (!Number.isFinite(this.valorServico) ||
            this.valorServico < 0) {
            erros.push('O valor do serviço é inválido.');
        }

        return erros;
    }
}

module.exports = OrdemServico;
