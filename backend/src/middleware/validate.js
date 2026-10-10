// Validates req.body against a zod schema and replaces it with the parsed (stripped) result.
module.exports = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const message = result.error.issues
      .map((issue) =>
        issue.message === 'Required' ? `${issue.path.join('.')} is required` : issue.message
      )
      .join(', ');
    return res.status(400).json({ message });
  }
  req.body = result.data;
  next();
};
