import { Link } from 'react-router-dom'
import { config } from '../../config'

/** The terms, in full. The same ones as the questions page answers shortly: change both together. */
export function Policies() {
  return (
    <section className="pd-page policies">
      <h1 className="pd-d pd-title">Warranty and policies</h1>
      <p className="pd-sub">
        The full terms, in plain words. For the shorter questions, <Link to="/faq">read the answers here</Link>.
      </p>
      <div className="policies__list">
        <section>
          <h2 className="pd-d">Warranty</h2>
          <p>
            Every door we make is covered against manufacturing defects under normal domestic use. Ask us for the exact
            term and what it covers before you order. The written warranty is issued with your final invoice, so you have
            it in hand either way.
          </p>
          <p>
            What it does not cover: physical damage and misuse, standing water at the frame, alterations made by others,
            and natural variation in wood grain and colour, which is the point of buying real timber. Claims are settled
            with repair first, and replacement where repair is not possible.
          </p>
        </section>
        <section>
          <h2 className="pd-d">Measurement visit</h2>
          <p>
            Sending us an order books a free measurement visit anywhere in {config.serviceCity}. It costs nothing and
            does not commit you. Our fitter measures the frame, checks the swing side and level, and confirms the final
            size and price, at the same rate as the site. Production begins only after your go-ahead.
          </p>
        </section>
        <section>
          <h2 className="pd-d">Payment</h2>
          <p>
            Nothing is collected online. After you confirm the measurements, 50% is collected to begin production. The
            balance is due after installation, once you have inspected the door. We accept UPI, bank transfer and all
            major cards.
          </p>
        </section>
        <section>
          <h2 className="pd-d">Delivery and installation</h2>
          <p>
            A made-to-measure door takes 10 to 14 working days from your confirmation. Across {config.serviceCity},
            delivery and installation happen in a single visit by our own crew: the door is hung on our hinges, aligned
            and sealed, and the site is left clean.
          </p>
          <p>
            Outside the city we supply the material, not the fitting: timber, ply and finished doors can be freighted to
            you, but our crews do not travel to install them. Send us your pincode before you order and we will tell you
            exactly what we can do for that address.
          </p>
        </section>
        <section>
          <h2 className="pd-d">Cancellation and refunds</h2>
          <p>
            Cancel free of charge any time before production begins, which means up to the moment you confirm the
            measurements. Each door is cut to your exact opening, so an order cannot be cancelled once production starts,
            and the 50% paid by then covers the door made for you. If anything delays your order past the 10 to 14
            working days we quote, we will call you and sort it out with you.
          </p>
        </section>
        <section>
          <h2 className="pd-d">Contact</h2>
          <ul className="policies__contact">
            <li>{config.brand}</li>
            <li>
              <a href={`tel:${config.phoneTel}`}>{config.phoneDisplay}</a>
            </li>
            <li>
              <a href={`mailto:${config.email}`}>{config.email}</a>
            </li>
            <li>{config.hours}</li>
          </ul>
        </section>
      </div>
    </section>
  )
}
