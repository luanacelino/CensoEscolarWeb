
import { useEffect, useState } from 'react'
import {
  Container,
  Table,
  Badge,
  Form,
  Row,
  Col,
  Card,
  Button,
  Modal
} from 'react-bootstrap'

import Search from '../components/Search'

function InstituicoesEnsino() {
  const [pesquisa, setPesquisa] = useState('')
  const [municipioSelecionado, setMunicipioSelecionado] = useState('')
  const [instituicaoSelecionada, setInstituicaoSelecionada] = useState(null)

  const [dadosInstituicoes, setDadosInstituicoes] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  const [mostrarModal, setMostrarModal] = useState(false)
  const [instituicaoParaEditar, setInstituicaoParaEditar] = useState(null)

  // Busca as instituições na API
  const listarInstituicoes = () => {
    setCarregando(true)
    setErro('')

    fetch('http://localhost:5000/instituicoesensino')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Não foi possível buscar as instituições na API.')
        }

        return response.json()
      })
      .then((data) => {
        const instituicoes = Array.isArray(data) ? data : data.data || []
        setDadosInstituicoes([...instituicoes])
      })
      .catch((error) => {
        console.error('Erro na requisição da API:', error)
        setErro(error.message || 'Erro ao conectar com a API.')
      })
      .finally(() => {
        setCarregando(false)
      })
  }

  // Abre o modal para cadastrar
  const abrirCadastro = () => {
    setInstituicaoParaEditar(null)
    setMostrarModal(true)
  }

  // Abre o modal para editar
  const abrirEdicao = (instituicao) => {
    setInstituicaoParaEditar(instituicao)
    setMostrarModal(true)
  }

  // Fecha o modal
  const fecharModal = () => {
    setMostrarModal(false)
    setInstituicaoParaEditar(null)
  }

  // Atualiza a listagem após cadastro ou edição
  const salvarInstituicao = () => {
    fecharModal()
    listarInstituicoes()
  }

  // Exclui uma instituição
  const removerInstituicao = (id, nome) => {
    const confirmar = window.confirm(
      `Deseja realmente excluir a instituição ${nome}?`
    )

    if (confirmar) {
      fetch(`http://localhost:5000/instituicoesensino/${id}`, {
        method: 'DELETE'
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error('Não foi possível excluir a instituição.')
          }

          setDadosInstituicoes(
            dadosInstituicoes.filter((instituicao) => instituicao.id !== id)
          )

          if (instituicaoSelecionada?.id === id) {
            setInstituicaoSelecionada(null)
          }
        })
        .catch((error) => {
          console.error('Erro ao excluir instituição:', error)
          window.alert('Não foi possível excluir a instituição.')
        })
    }
  }

  // Botão de lixeira reutilizado nos três locais
  const BotaoExcluir = ({ instituicao }) => (
    <Button
      variant="danger"
      size="sm"
      title="Excluir instituição"
      aria-label="Excluir instituição"
      className="d-flex align-items-center justify-content-center"
      style={{
        width: '34px',
        height: '34px',
        padding: 0
      }}
      onClick={() =>
        removerInstituicao(instituicao.id, instituicao.no_entidade)
      }
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="17"
        height="17"
        viewBox="0 0 16 16"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z" />
        <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1 0-2H5.5l1-1h3l1 1h3a1 1 0 0 1 1 1zM4 4v9a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4H4z" />
      </svg>
    </Button>
  )

  useEffect(() => {
    listarInstituicoes()
  }, [])

  if (carregando) {
    return (
      <Container className="mt-5 mb-5">
        <p className="text-center">Carregando instituições de ensino...</p>
      </Container>
    )
  }

  if (erro) {
    return (
      <Container className="mt-5 mb-5">
        <div className="alert alert-danger" role="alert">
          <p className="mb-2">{erro}</p>
          <Button variant="outline-danger" onClick={listarInstituicoes}>
            Tentar novamente
          </Button>
        </div>
      </Container>
    )
  }

  // Ranking das dez maiores instituições da Paraíba
  const instituicoes = [...dadosInstituicoes]
    .filter((instituicao) => Number(instituicao.co_uf) === 25)
    .sort(
      (a, b) =>
        Number(b.qt_mat_bas || 0) - Number(a.qt_mat_bas || 0)
    )
    .slice(0, 10)

  // Municípios disponíveis
  const municipios = [
    ...new Set(
      dadosInstituicoes.map((instituicao) => instituicao.no_municipio)
    )
  ].sort((a, b) => a.localeCompare(b, 'pt-BR'))

  // Normaliza o texto para facilitar pesquisas
  function normalizarTexto(texto) {
    return String(texto || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
  }

  const existeFiltro =
    pesquisa.trim() !== '' || municipioSelecionado !== ''

  // Filtra as instituições
  const resultadosPesquisa = existeFiltro
    ? dadosInstituicoes
        .filter((instituicao) => {
          const nome = normalizarTexto(instituicao.no_entidade)
          const municipio = normalizarTexto(instituicao.no_municipio)
          const termo = normalizarTexto(pesquisa.trim())

          const correspondePesquisa =
            !termo ||
            nome.includes(termo) ||
            municipio.includes(termo)

          const correspondeMunicipio =
            !municipioSelecionado ||
            instituicao.no_municipio === municipioSelecionado

          return correspondePesquisa && correspondeMunicipio
        })
        .sort((a, b) =>
          a.no_entidade.localeCompare(b.no_entidade, 'pt-BR')
        )
    : []

  // Formata números
  function formatarNumero(valor) {
    return Number(valor || 0).toLocaleString('pt-BR')
  }

  // Destaque das três primeiras posições
  function obterDestaque(indice) {
    if (indice === 0) {
      return { cor: 'warning', texto: '1º lugar' }
    }

    if (indice === 1) {
      return { cor: 'secondary', texto: '2º lugar' }
    }

    if (indice === 2) {
      return { cor: 'danger', texto: '3º lugar' }
    }

    return null
  }

  // Limpa os filtros
  function limparPesquisa() {
    setPesquisa('')
    setMunicipioSelecionado('')
    setInstituicaoSelecionada(null)
  }

  return (
    <Container className="mt-5 mb-5">

      {/* Cabeçalho */}
      <div className="text-center mb-4">
        <h2 className="mb-3">
          Instituições de Ensino da Paraíba
        </h2>

        <p className="text-muted">
          Consulte as instituições de ensino da Paraíba e confira
          os dados do Censo Escolar 2025.
        </p>
      </div>

      {/* Pesquisa e filtros */}
      <Card className="shadow-sm mb-4">
        <Card.Body className="p-4">
          <h4 className="mb-2">
            Pesquisar instituição
          </h4>

          <p className="text-muted mb-4">
            Utilize o nome da instituição ou selecione um município
            para encontrar os registros na base de dados.
          </p>

          <Row className="g-3">
            <Col xs={12} md={7}>
              <Form.Group>
                <Form.Label className="fw-semibold">
                  Nome da instituição
                </Form.Label>

                <div className="d-flex gap-2">
                  <Form.Control
                    type="text"
                    placeholder="Ex.: Escola Municipal..."
                    value={pesquisa}
                    onChange={(e) => {
                      setPesquisa(e.target.value)
                      setInstituicaoSelecionada(null)
                    }}
                  />

                  <Button
                    variant="outline-primary"
                    title="Adicionar"
                    onClick={abrirCadastro}
                  >
                    +
                  </Button>
                </div>

                <Form.Text className="text-muted">
                  A pesquisa funciona mesmo sem acentos.
                </Form.Text>
              </Form.Group>
            </Col>

            <Col xs={12} md={5}>
              <Form.Group>
                <Form.Label className="fw-semibold">
                  Município
                </Form.Label>

                <Form.Select
                  value={municipioSelecionado}
                  onChange={(e) => {
                    setMunicipioSelecionado(e.target.value)
                    setInstituicaoSelecionada(null)
                  }}
                >
                  <option value="">
                    Todos os municípios
                  </option>

                  {municipios.map((municipio) => (
                    <option key={municipio} value={municipio}>
                      {municipio}
                    </option>
                  ))}
                </Form.Select>

                <Form.Text className="text-muted">
                  Selecione um município da Paraíba.
                </Form.Text>
              </Form.Group>
            </Col>
          </Row>

          {/* Modal de cadastro e edição */}
          <Modal
            show={mostrarModal}
            onHide={fecharModal}
            centered
          >
            <Modal.Header closeButton>
              <Modal.Title>
                {instituicaoParaEditar
                  ? 'Editar instituição'
                  : 'Adicionar instituição'}
              </Modal.Title>
            </Modal.Header>

            <Modal.Body>
              <Search
                instituicaoParaEditar={instituicaoParaEditar}
                onCadastroSucesso={salvarInstituicao}
              />
            </Modal.Body>

            <Modal.Footer>
              <Button
                variant="secondary"
                onClick={fecharModal}
              >
                Close
              </Button>

              <Button
                variant="primary"
                type="submit"
                form="formSearch"
              >
                Save Changes
              </Button>
            </Modal.Footer>
          </Modal>

          {/* Resultados da pesquisa */}
          {existeFiltro && (
            <div className="mt-4">
              <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-3">
                <span className="fw-semibold">
                  Resultados encontrados: {resultadosPesquisa.length}
                </span>

                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={limparPesquisa}
                >
                  Limpar filtros
                </Button>
              </div>

              {resultadosPesquisa.length > 0 ? (
                <>
                  <div className="list-group">
                    {resultadosPesquisa.slice(0, 15).map((instituicao) => (
                      <div
                        key={instituicao.id}
                        className={`list-group-item ${
                          instituicaoSelecionada?.id === instituicao.id
                            ? 'active'
                            : ''
                        }`}
                      >
                        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2">
                          <button
                            type="button"
                            className="btn btn-link text-start text-decoration-none p-0 flex-grow-1"
                            onClick={() =>
                              setInstituicaoSelecionada(instituicao)
                            }
                          >
                            <div className="d-flex flex-column flex-md-row justify-content-between gap-1">
                              <span className="fw-semibold">
                                {instituicao.no_entidade}
                              </span>

                              <small>
                                {instituicao.no_municipio}
                              </small>
                            </div>

                            <small>
                              Código: {instituicao.co_entidade}
                            </small>
                          </button>

                          <div className="d-flex gap-2">
                            <Button
                              variant="outline-primary"
                              size="sm"
                              onClick={() => abrirEdicao(instituicao)}
                            >
                              Editar
                            </Button>

                            <BotaoExcluir instituicao={instituicao} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {resultadosPesquisa.length > 15 && (
                    <p className="text-muted small mt-2 mb-0">
                      Exibindo os primeiros 15 resultados.
                      Refine os filtros para encontrar uma instituição específica.
                    </p>
                  )}
                </>
              ) : (
                <div className="alert alert-warning mb-0">
                  Nenhuma instituição foi encontrada.
                  Verifique os filtros informados.
                </div>
              )}
            </div>
          )}

          {/* Detalhes da instituição selecionada */}
          {instituicaoSelecionada && (
            <Card className="mt-4 border-primary">
              <Card.Body>
                <div className="d-flex flex-column flex-md-row justify-content-between gap-2">
                  <div>
                    <Badge bg="success" className="mb-2">
                      Instituição selecionada
                    </Badge>

                    <Card.Title>
                      {instituicaoSelecionada.no_entidade}
                    </Card.Title>

                    <Card.Subtitle className="text-muted">
                      {instituicaoSelecionada.no_municipio} - PB
                    </Card.Subtitle>
                  </div>

                  <div className="text-md-end">
                    <small className="text-muted">
                      Código da instituição
                    </small>

                    <div className="fw-bold">
                      {instituicaoSelecionada.co_entidade}
                    </div>
                  </div>
                </div>

                <div className="d-flex gap-2 mt-3">
                  <Button
                    variant="outline-primary"
                    size="sm"
                    onClick={() => abrirEdicao(instituicaoSelecionada)}
                  >
                    Editar
                  </Button>

                  <BotaoExcluir instituicao={instituicaoSelecionada} />
                </div>

                <hr />

                <h5 className="mb-3">
                  Dados de matrículas
                </h5>

                <Row className="g-3">
                  <Col xs={12} sm={6} md={4}>
                    <Card className="h-100 bg-primary text-white">
                      <Card.Body>
                        <Card.Text>Total de matrículas</Card.Text>
                        <Card.Title>
                          {formatarNumero(instituicaoSelecionada.qt_matricula)}
                        </Card.Title>
                      </Card.Body>
                    </Card>
                  </Col>

                  <Col xs={12} sm={6} md={4}>
                    <Card className="h-100">
                      <Card.Body>
                        <Card.Text>Educação básica</Card.Text>
                        <Card.Title>
                          {formatarNumero(instituicaoSelecionada.qt_mat_bas)}
                        </Card.Title>
                      </Card.Body>
                    </Card>
                  </Col>

                  <Col xs={12} sm={6} md={4}>
                    <Card className="h-100">
                      <Card.Body>
                        <Card.Text>Educação infantil</Card.Text>
                        <Card.Title>
                          {formatarNumero(instituicaoSelecionada.qt_mat_inf)}
                        </Card.Title>
                      </Card.Body>
                    </Card>
                  </Col>

                  <Col xs={12} sm={6} md={4}>
                    <Card className="h-100">
                      <Card.Body>
                        <Card.Text>Ensino fundamental</Card.Text>
                        <Card.Title>
                          {formatarNumero(instituicaoSelecionada.qt_mat_fund)}
                        </Card.Title>
                      </Card.Body>
                    </Card>
                  </Col>

                  <Col xs={12} sm={6} md={4}>
                    <Card className="h-100">
                      <Card.Body>
                        <Card.Text>Ensino médio</Card.Text>
                        <Card.Title>
                          {formatarNumero(instituicaoSelecionada.qt_mat_med)}
                        </Card.Title>
                      </Card.Body>
                    </Card>
                  </Col>

                  <Col xs={12} sm={6} md={4}>
                    <Card className="h-100">
                      <Card.Body>
                        <Card.Text>Educação profissional</Card.Text>
                        <Card.Title>
                          {formatarNumero(instituicaoSelecionada.qt_mat_prof)}
                        </Card.Title>
                      </Card.Body>
                    </Card>
                  </Col>

                  <Col xs={12} sm={6} md={4}>
                    <Card className="h-100">
                      <Card.Body>
                        <Card.Text>Educação de jovens e adultos</Card.Text>
                        <Card.Title>
                          {formatarNumero(instituicaoSelecionada.qt_mat_eja)}
                        </Card.Title>
                      </Card.Body>
                    </Card>
                  </Col>

                  <Col xs={12} sm={6} md={4}>
                    <Card className="h-100">
                      <Card.Body>
                        <Card.Text>Educação especial</Card.Text>
                        <Card.Title>
                          {formatarNumero(instituicaoSelecionada.qt_mat_esp)}
                        </Card.Title>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          )}
        </Card.Body>
      </Card>

      {/* Ranking das dez maiores instituições */}
      <div className="mt-5">
        <div className="text-center mb-4">
          <h3>
            10 maiores instituições de ensino da Paraíba
          </h3>

          <p className="text-muted">
            Ranking estadual conforme a quantidade de matrículas
            na educação básica.
          </p>
        </div>

        <div className="bg-light border rounded p-3 mb-4">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
            <span className="fw-semibold">
              Ranking estadual
            </span>

            <Badge bg="primary" className="p-2">
              Top 10 instituições
            </Badge>
          </div>
        </div>

        <Table
          striped
          bordered
          hover
          responsive
          className="align-middle text-center"
        >
          <thead className="table-primary">
            <tr>
              <th scope="col">Posição</th>
              <th scope="col">Código</th>
              <th scope="col">Instituição</th>
              <th scope="col">Município</th>
              <th scope="col">Matrículas básicas</th>
              <th scope="col">Ação</th>
            </tr>
          </thead>

          <tbody>
            {instituicoes.map((instituicao, indice) => {
              const destaque = obterDestaque(indice)

              return (
                <tr
                  key={instituicao.id}
                  className={indice < 3 ? 'fw-semibold' : ''}
                >
                  <td>
                    {destaque ? (
                      <Badge bg={destaque.cor}>
                        {destaque.texto}
                      </Badge>
                    ) : (
                      `${indice + 1}º`
                    )}
                  </td>

                  <td>
                    {instituicao.co_entidade}
                  </td>

                  <td className="text-start">
                    {instituicao.no_entidade}
                  </td>

                  <td>
                    {instituicao.no_municipio}
                  </td>

                  <td className="fw-bold">
                    {formatarNumero(instituicao.qt_mat_bas)}
                  </td>

                  <td>
                    <div className="d-flex justify-content-center gap-2">
                      <Button
                        variant="outline-primary"
                        size="sm"
                        onClick={() => abrirEdicao(instituicao)}
                      >
                        Editar
                      </Button>

                      <BotaoExcluir instituicao={instituicao} />
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </Table>
      </div>

      {/* Fonte dos dados */}
      <p className="text-muted text-end mt-3">
        <small>
          Fonte: Censo Escolar 2025.
        </small>
      </p>

    </Container>
  )
}

export default InstituicoesEnsino
