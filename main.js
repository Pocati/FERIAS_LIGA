document.addEventListener('DOMContentLoaded', function() {
            // Referências aos elementos do DOM
            const employeeForm = document.getElementById('employeeForm');
            const employeeCount = document.getElementById('employeeCount');
            const alertSection = document.getElementById('alertSection');
            const alertMessage = document.getElementById('alertMessage');
            const sectorsNav = document.getElementById('sectorsNav');
            const sectorsContent = document.getElementById('sectorsContent');
            const editModal = document.getElementById('editModal');
            const editForm = document.getElementById('editForm');
            const closeModal = document.querySelector('.close');
            
            // Array para armazenar os funcionários
            let employees = JSON.parse(localStorage.getItem('employees')) || [];
            
            // Lista de setores
            const sectors = [
                'Recepção', 'Admissão', 'Macroscopia', 'Inclusão', 'Microtomia', 
                'Coloração', 'Imunoistoquímica', 'Arquivo', 'Descarte', 'POL', 'CECAN'
            ];
            
            // Inicializar a navegação por setores
            function initSectorsNavigation() {
                // Limpar navegação e conteúdo existente
                sectorsNav.innerHTML = '';
                sectorsContent.innerHTML = '';
                
                // Criar abas de navegação para cada setor
                sectors.forEach((sector, index) => {
                    // Criar aba de navegação
                    const tab = document.createElement('div');
                    tab.className = 'sector-tab' + (index === 0 ? ' active' : '');
                    tab.textContent = sector;
                    tab.setAttribute('data-sector', sector);
                    
                    tab.addEventListener('click', function() {
                        // Remover classe active de todas as abas
                        document.querySelectorAll('.sector-tab').forEach(t => t.classList.remove('active'));
                        // Adicionar classe active à aba clicada
                        this.classList.add('active');
                        // Mostrar o conteúdo do setor selecionado
                        showSectorContent(sector);
                    });
                    
                    sectorsNav.appendChild(tab);
                    
                    // Criar conteúdo do setor
                    const content = document.createElement('div');
                    content.className = 'sector-content' + (index === 0 ? ' active' : '');
                    content.id = `sector-${sector}`;
                    
                    const table = document.createElement('table');
                    table.innerHTML = `
                        <thead>
                            <tr>
                                <th>Nome</th>
                                <th>Férias</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody id="employees-${sector}">
                            <!-- Os funcionários deste setor serão listados aqui -->
                        </tbody>
                    `;
                    
                    content.appendChild(table);
                    sectorsContent.appendChild(content);
                });
            }
            
            // Mostrar conteúdo de um setor específico
            function showSectorContent(sector) {
                // Esconder todos os conteúdos
                document.querySelectorAll('.sector-content').forEach(content => {
                    content.classList.remove('active');
                });
                
                // Mostrar o conteúdo do setor selecionado
                const sectorContent = document.getElementById(`sector-${sector}`);
                if (sectorContent) {
                    sectorContent.classList.add('active');
                }
            }
            
            // Atualizar a contagem de funcionários
            function updateEmployeeCount() {
                employeeCount.textContent = employees.length;
            }
            
            // Renderizar a lista de funcionários por setor
            function renderEmployees() {
                // Para cada setor, renderizar seus funcionários
                sectors.forEach(sector => {
                    const sectorEmployeesList = document.getElementById(`employees-${sector}`);
                    if (!sectorEmployeesList) return;
                    
                    // Limpar a lista
                    sectorEmployeesList.innerHTML = '';
                    
                    // Obter funcionários deste setor
                    const sectorEmployees = employees.filter(emp => emp.sector === sector);
                    
                    if (sectorEmployees.length === 0) {
                        const emptyRow = document.createElement('tr');
                        emptyRow.innerHTML = `
                            <td colspan="3" class="empty-state">
                                <div>Nenhum funcionário cadastrado neste setor</div>
                            </td>
                        `;
                        sectorEmployeesList.appendChild(emptyRow);
                        return;
                    }
                    
                    // Adicionar funcionários à lista
                    sectorEmployees.forEach((employee, index) => {
                        const globalIndex = employees.findIndex(emp => 
                            emp.name === employee.name && emp.sector === employee.sector
                        );
                        
                        const row = document.createElement('tr');
                        
                        // Verificar se tem férias cadastradas
                        const hasVacation = employee.vacationStart && employee.vacationEnd;
                        const vacationText = hasVacation ? 
                            `${formatDate(employee.vacationStart)} a ${formatDate(employee.vacationEnd)}` : 
                            'Não definido';
                        
                        const vacationStatus = hasVacation ? 
                            '<span class="vacation-status vacation-planned">Programada</span>' : 
                            '<span class="vacation-status no-vacation">Sem férias</span>';
                        
                        row.innerHTML = `
                            <td>${employee.name}</td>
                            <td>${vacationText} ${vacationStatus}</td>
                            <td class="actions-cell">
                                <button class="edit-btn" onclick="openEditModal(${globalIndex})" title="Editar">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="delete-btn" onclick="deleteEmployee(${globalIndex})" title="Excluir">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </td>
                        `;
                        
                        sectorEmployeesList.appendChild(row);
                    });
                });
                
                updateEmployeeCount();
                checkVacationConflicts();
            }
            
            // Formatar data para exibição
            function formatDate(dateString) {
                if (!dateString) return '';
                const date = new Date(dateString);
                return date.toLocaleDateString('pt-BR');
            }
            
            // Adicionar um novo funcionário
            employeeForm.addEventListener('submit', function(e) {
                e.preventDefault();
                
                const name = document.getElementById('name').value;
                const sector = document.getElementById('sector').value;
                
                const newEmployee = {
                    name,
                    sector
                    // vacationStart e vacationEnd serão definidos posteriormente na edição
                };
                
                employees.push(newEmployee);
                localStorage.setItem('employees', JSON.stringify(employees));
                
                employeeForm.reset();
                renderEmployees();
                
                // Ativar a aba do setor do novo funcionário
                activateSectorTab(sector);
            });
            
            // Ativar a aba de um setor específico
            function activateSectorTab(sector) {
                // Remover classe active de todas as abas
                document.querySelectorAll('.sector-tab').forEach(t => t.classList.remove('active'));
                
                // Encontrar e ativar a aba do setor
                const sectorTab = document.querySelector(`.sector-tab[data-sector="${sector}"]`);
                if (sectorTab) {
                    sectorTab.classList.add('active');
                    showSectorContent(sector);
                }
            }
            
            // Abrir modal de edição
            window.openEditModal = function(index) {
                const employee = employees[index];
                
                document.getElementById('editIndex').value = index;
                document.getElementById('editName').value = employee.name;
                document.getElementById('editSector').value = employee.sector;
                document.getElementById('editVacationStart').value = employee.vacationStart || '';
                document.getElementById('editVacationEnd').value = employee.vacationEnd || '';
                
                editModal.style.display = 'flex';
            };
            
            // Fechar modal de edição
            closeModal.addEventListener('click', function() {
                editModal.style.display = 'none';
            });
            
            // Fechar modal clicando fora dele
            window.addEventListener('click', function(event) {
                if (event.target === editModal) {
                    editModal.style.display = 'none';
                }
            });
            
            // Salvar edição do funcionário
            editForm.addEventListener('submit', function(e) {
                e.preventDefault();
                
                const index = document.getElementById('editIndex').value;
                const name = document.getElementById('editName').value;
                const sector = document.getElementById('editSector').value;
                const vacationStart = document.getElementById('editVacationStart').value;
                const vacationEnd = document.getElementById('editVacationEnd').value;
                
                employees[index] = {
                    name,
                    sector,
                    vacationStart,
                    vacationEnd
                };
                
                localStorage.setItem('employees', JSON.stringify(employees));
                editModal.style.display = 'none';
                renderEmployees();
                
                // Ativar a aba do setor do funcionário editado
                activateSectorTab(sector);
            });
            
            // Deletar um funcionário
            window.deleteEmployee = function(index) {
                if (confirm('Tem certeza que deseja excluir este funcionário?')) {
                    const sector = employees[index].sector;
                    employees.splice(index, 1);
                    localStorage.setItem('employees', JSON.stringify(employees));
                    renderEmployees();
                    
                    // Manter o foco no setor do funcionário excluído
                    activateSectorTab(sector);
                }
            };
            
            // Verificar conflitos de férias
            function checkVacationConflicts() {
                // Esconder alerta inicialmente
                alertSection.classList.add('hidden');
                
                const sectorsWithConflicts = {};
                
                // Verificar para cada setor
                sectors.forEach(sector => {
                    const sectorEmployees = employees.filter(emp => emp.sector === sector && emp.vacationStart && emp.vacationEnd);
                    
                    if (sectorEmployees.length >= 2) {
                        // Verificar sobreposição de datas para cada par de funcionários
                        for (let i = 0; i < sectorEmployees.length; i++) {
                            for (let j = i + 1; j < sectorEmployees.length; j++) {
                                const emp1 = sectorEmployees[i];
                                const emp2 = sectorEmployees[j];
                                
                                if (datesOverlap(emp1.vacationStart, emp1.vacationEnd, emp2.vacationStart, emp2.vacationEnd)) {
                                    if (!sectorsWithConflicts[sector]) {
                                        sectorsWithConflicts[sector] = [];
                                    }
                                    
                                    // Evitar duplicatas
                                    const conflictPair = `${emp1.name} e ${emp2.name}`;
                                    if (!sectorsWithConflicts[sector].includes(conflictPair)) {
                                        sectorsWithConflicts[sector].push(conflictPair);
                                    }
                                }
                            }
                        }
                    }
                });
                
                // Exibir alerta se houver conflitos
                if (Object.keys(sectorsWithConflicts).length > 0) {
                    let message = '';
                    
                    for (const sector in sectorsWithConflicts) {
                        message += `<strong>${sector}:</strong> ${sectorsWithConflicts[sector].join(', ')}<br>`;
                    }
                    
                    alertMessage.innerHTML = message;
                    alertSection.classList.remove('hidden');
                }
            }
            
            // Verificar se duas faixas de datas se sobrepõem
            function datesOverlap(start1, end1, start2, end2) {
                const startDate1 = new Date(start1);
                const endDate1 = new Date(end1);
                const startDate2 = new Date(start2);
                const endDate2 = new Date(end2);
                
                return (startDate1 <= endDate2 && endDate1 >= startDate2);
            }
            
            // Inicializar a aplicação
            initSectorsNavigation();
            renderEmployees();
        });