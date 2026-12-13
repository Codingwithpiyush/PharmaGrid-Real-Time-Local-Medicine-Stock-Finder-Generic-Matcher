# Build stage
FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN MAVEN_OPTS="-Xmx384m" mvn -B -DskipTests package

# Runtime stage
FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8081

# Parse Render DATABASE_URL (postgres://user:pass@host:port/db) into Spring JDBC env vars if SPRING_DATASOURCE_URL is not set
ENTRYPOINT ["sh", "-c", "if [ -z \"$SPRING_DATASOURCE_URL\" ] && [ -n \"$DATABASE_URL\" ]; then CLEAN_URL=$(echo \"$DATABASE_URL\" | sed -E 's|^postgres(ql)?://||'); CREDS=${CLEAN_URL%%@*}; HOST_DB=${CLEAN_URL#*@}; export SPRING_DATASOURCE_USERNAME=${CREDS%%:*}; export SPRING_DATASOURCE_PASSWORD=${CREDS#*:}; export SPRING_DATASOURCE_URL=\"jdbc:postgresql://${HOST_DB}\"; fi; exec java -Xmx360m -Xms128m -Dspring.jpa.show-sql=false -jar /app/app.jar"]
