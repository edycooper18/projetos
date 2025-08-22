document.addEventListener('DOMContentLoaded', () => {
    const eventTitle = document.getElementById('event-title');
    const eventDescription = document.getElementById('event-description');
    const timeSlotsContainer = document.getElementById('time-slots-container');
    const selectedTimeDisplay = document.getElementById('selected-time-display');
    const seatsGrid = document.getElementById('seats-grid');
    const selectedSeatsDisplay = document.getElementById('selected-seats-display');
    const totalPriceDisplay = document.getElementById('total-price-display');
    const clearSelectionBtn = document.getElementById('clear-selection-btn');
    const reserveBtn = document.getElementById('reserve-btn');
    const messageBox = document.getElementById('message-box');
    const messageText = document.getElementById('message-text');
    const closeMessageBtn = document.getElementById('close-message-btn');
    const seatPrice = 15.00;

    let eventsData = {
        currentEventId: 'jazz_night',
        details: {
            'jazz_night': {
                name: 'Noite de Jazz no Centro Cultural',
                description: 'Uma noite mágica com os melhores músicos de jazz da cidade.',
                slots: {}
            }
        }
    };

    const totalRows = 5;
    const totalSeatsPerRow = 8;

    function createInitialSeats() {
        const seats = [];
        for (let r = 0; r < totalRows; r++) {
            for (let c = 0; c < totalSeatsPerRow; c++) {
                const seatId = String.fromCharCode(65 + r) + (c + 1);
                seats.push({ id: seatId, status: 'available' });
            }
        }
        return seats;
    }

    if (!localStorage.getItem('eventBookingData')) {
        eventsData.details.jazz_night.slots = {
            'slot_1900': { time: '19:00 - 20:30', seats: createInitialSeats() },
            'slot_2100': { time: '21:00 - 22:30', seats: createInitialSeats() }
        };
        localStorage.setItem('eventBookingData', JSON.stringify(eventsData));
    }

    let currentSelectTimeSlotId = null;
    let selectedSeats = [];

    function showMessage(message) {
        messageText.textContent = message;
        messageBox.style.display = 'flex';
    }

    function hideMessage() {
        messageBox.style.display = 'none';
    }

    function saveData() {
        localStorage.setItem('eventBookingData', JSON.stringify(eventsData));
    }

    function loadData() {
        const savedData = localStorage.getItem('eventBookingData'); // corrigido nome da chave
        if (savedData) {
            eventsData = JSON.parse(savedData);
        }
    }

    function renderEventInfo() {
        const event = eventsData.details[eventsData.currentEventId];
        eventTitle.textContent = event.name;
        eventDescription.textContent = event.description;
    }

    function renderTimeSlots() {
        timeSlotsContainer.innerHTML = '';
        const event = eventsData.details[eventsData.currentEventId];

        const sortedSlotKeys = Object.keys(event.slots).sort((a, b) => {
            const timeA = event.slots[a].time.split(' ')[0];
            const timeB = event.slots[b].time.split(' ')[0];
            return timeA.localeCompare(timeB);
        });

        sortedSlotKeys.forEach(slotId => {
            const slot = event.slots[slotId];
            const button = document.createElement('button');
            button.classList.add('time-slot-button');
            button.textContent = slot.time;
            button.dataset.slotId = slotId;
            button.addEventListener('click', () => handleTimeSlotSelection(slotId));
            timeSlotsContainer.appendChild(button);
        });

        if (!currentSelectTimeSlotId) {
            currentSelectTimeSlotId = sortedSlotKeys[0];
        }

        updateTimeActiveState(currentSelectTimeSlotId);
    }

    function updateTimeActiveState(activeSlotId) {
        document.querySelectorAll('.time-slot-button').forEach(button => {
            button.classList.remove('active');
            if (button.dataset.slotId === activeSlotId) {
                button.classList.add('active');
            }
        });
        selectedTimeDisplay.textContent = eventsData.details[eventsData.currentEventId].slots[activeSlotId].time;
    }

    function renderSeats() {
        seatsGrid.innerHTML = '';
        const currentSlot = eventsData.details[eventsData.currentEventId].slots[currentSelectTimeSlotId];
        seatsGrid.style.gridTemplateColumns = `repeat(${totalSeatsPerRow}, 1fr)`;

        currentSlot.seats.forEach(seat => {
            const seatDiv = document.createElement('div');
            seatDiv.classList.add('seat', seat.status);
            seatDiv.textContent = seat.id;
            seatDiv.dataset.seatId = seat.id;

            if (seat.status === 'available' || seat.status === 'selected') {
                seatDiv.addEventListener('click', () => handleSeatSelection(seat.id));
            }

            seatsGrid.appendChild(seatDiv);
        });

        updateBookingSummary();
        updateReserveButtonState();
    }

    function updateBookingSummary() {
        selectedSeatsDisplay.textContent = selectedSeats.length === 0 ? 'Nenhuma' : selectedSeats.join(', ');
        totalPriceDisplay.textContent = `R$ ${(selectedSeats.length * seatPrice).toFixed(2)}`;
    }

    function handleTimeSlotSelection(slotId) {
        if (currentSelectTimeSlotId === slotId) return;

        if (selectedSeats.length > 0 && currentSelectTimeSlotId) {
            const previousSlot = eventsData.details[eventsData.currentEventId].slots[currentSelectTimeSlotId];
            selectedSeats.forEach(seatId => {
                const seat = previousSlot.seats.find(s => s.id === seatId);
                if (seat && seat.status === 'selected') {
                    seat.status = 'available';
                }
            });
            selectedSeats = [];
        }

        currentSelectTimeSlotId = slotId;
        updateTimeActiveState(slotId);
        renderSeats();
    }

    function handleSeatSelection(seatId) {
        const currentSlot = eventsData.details[eventsData.currentEventId].slots[currentSelectTimeSlotId];
        const seat = currentSlot.seats.find(s => s.id === seatId);

        if (!seat || seat.status === 'reserved') {
            showMessage('Esta vaga já está reservada.');
            return;
        }

        if (seat.status === 'available') {
            seat.status = 'selected';
            selectedSeats.push(seatId);
        } else if (seat.status === 'selected') {
            seat.status = 'available';
            selectedSeats = selectedSeats.filter(id => id !== seatId);
        }

        saveData();
        renderSeats();
    }

    function handleReserveSeats() {
        if (selectedSeats.length === 0) {
            showMessage('Nenhum assento selecionado para reservar.');
            return;
        }

        if (confirm(`Confirmar a reserva de ${selectedSeats.length} vaga(s) por R$ ${(selectedSeats.length * seatPrice).toFixed(2)}?`)) {
            const currentSlot = eventsData.details[eventsData.currentEventId].slots[currentSelectTimeSlotId];
            selectedSeats.forEach(seatId => {
                const seat = currentSlot.seats.find(s => s.id === seatId);
                if (seat && seat.status === 'selected') {
                    seat.status = 'reserved';
                }
            });
            selectedSeats = [];
            saveData();
            renderSeats();
            showMessage('Reserva realizada com sucesso!');
        }
    }

    function handleClearSelection() {
        if (selectedSeats.length === 0) {
            showMessage('Nenhum assento selecionado para limpar.');
            return;
        }

        if (confirm('Limpar todas as seleções de assentos?')) {
            const currentSlot = eventsData.details[eventsData.currentEventId].slots[currentSelectTimeSlotId];
            selectedSeats.forEach(seatId => {
                const seat = currentSlot.seats.find(s => s.id === seatId);
                if (seat && seat.status === 'selected') {
                    seat.status = 'available';
                }
            });
            selectedSeats = [];
            saveData();
            renderSeats();
            showMessage('Seleção de assentos limpa.');
        }
    }

    function updateReserveButtonState() {
        reserveBtn.disabled = selectedSeats.length === 0;
    }

    reserveBtn.addEventListener('click', handleReserveSeats);
    clearSelectionBtn.addEventListener('click', handleClearSelection);
    closeMessageBtn.addEventListener('click', hideMessage);
    messageBox.addEventListener('click', (e) => {
        if (e.target === messageBox) {
            hideMessage();
        }
    });

    loadData();
    renderEventInfo();
    renderTimeSlots();
    renderSeats();
});