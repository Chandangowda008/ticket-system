import React, { useState, useCallback } from 'react';
import TicketForm from './TicketForm';
import TicketList from './TicketList';
import StatsDashboard from './StatsDashboard';
import '../App.css';

function App() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleTicketCreated = useCallback(() => {
    // Trigger refresh of TicketList and StatsDashboard
    setRefreshTrigger((prev) => prev + 1);
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Support Ticket System</h1>
        <p>Manage and track support tickets with AI-powered classification</p>
      </header>

      <main className="app-main">
        <section className="section">
          <TicketForm onTicketCreated={handleTicketCreated} />
        </section>

        <section className="section">
          <StatsDashboard refreshTrigger={refreshTrigger} />
        </section>

        <section className="section">
          <TicketList refreshTrigger={refreshTrigger} />
        </section>
      </main>

      <footer className="app-footer">
        <p>&copy; 2026 Support Ticket System. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;
