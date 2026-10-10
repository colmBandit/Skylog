import { useMemo } from 'react';
import { FaInfoCircle } from 'react-icons/fa';
import { getLogbookTotals, formatHM } from '../utils/logbook';
import './LogbookTotals.css';

// The totals a licence application asks for, across completed flights.
const LogbookTotals = ({ flightLogs }) => {
  const t = useMemo(() => getLogbookTotals(flightLogs), [flightLogs]);

  const groups = [
    {
      title: 'By role',
      items: [
        ['PIC', formatHM(t.byRole.pic)],
        ['Co-pilot', formatHM(t.byRole.copilot)],
        ['Dual', formatHM(t.byRole.dual)],
        ['Instructor', formatHM(t.byRole.instructor)],
      ],
    },
    {
      title: 'Conditions',
      items: [
        ['Night', formatHM(t.night)],
        ['Instrument', formatHM(t.instrument)],
        ['Cross-country', formatHM(t.crossCountry)],
      ],
    },
    {
      title: 'Landings',
      items: [
        ['Day', t.dayLandings],
        ['Night', t.nightLandings],
      ],
    },
  ];

  return (
    <section className="card logbook-totals">
      <div className="card-header">
        <div>
          <h2 className="card-title">Logbook totals</h2>
          <p className="card-subtitle">Completed flights, all time · times in h:mm</p>
        </div>
        <div className="totals-grand">
          <span>Total time</span>
          <strong className="mono">{formatHM(t.total)}</strong>
        </div>
      </div>

      <div className="totals-groups">
        {groups.map((group) => (
          <div key={group.title} className="totals-group">
            <h3>{group.title}</h3>
            <dl>
              {group.items.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd className="mono">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>

      {t.byRole.unspecified > 0 && (
        <p className="totals-note">
          <FaInfoCircle aria-hidden="true" />
          {formatHM(t.byRole.unspecified)} is from flights logged before roles were tracked. Edit
          those flights to assign a role.
        </p>
      )}
    </section>
  );
};

export default LogbookTotals;
