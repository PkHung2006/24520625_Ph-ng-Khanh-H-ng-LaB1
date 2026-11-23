import { NavLink, Outlet } from 'react-router'
import './people.css'

export default function PeopleLayout({ people }) {
    return (
        <div className="people-frame">
            <nav aria-label="People directory">
                {people.map((person) => (
                    <NavLink key={person.id} to={`/people/${person.id}`}>
                        {person.name}
                    </NavLink>
                ))}
            </nav>

            <main>
                <Outlet />
            </main>
        </div>
    )
}