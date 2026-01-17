export default function InputField({ label, value, setValue }) {
  return (
    <div className="field">
      <label>{label}</label>
      <input
        type="number"
        value={value}
        onChange={e => setValue(e.target.value)}
        required
      />
    </div>
  );
}
